import {Request, Response} from 'express';
import crypto from 'crypto';
import * as argon2 from "argon2";
import jwt from "jsonwebtoken";
import {
    BackendSignUpSchema,
    CreateUserPersistenceDto,
    EnumUserRole, ErrorResponseDto, LogoutAllResponseDto, LogoutResponseDto, SessionListResponseDto,
    SignInFormValues,
    SignInRequestSchema,
    SignInResponseDto,
    SignUpRequestDto,
    SlimUserDto,
    UpdateUserPersistenceDto,
    UpdateUserRequestDto,
    UpdateUserResponseDto,
    UserLinkDto
} from "@repo/shared";
import {UserService} from "@backend/services/user.service";
import {userService} from "@backend/controllers/index";
import {
    AuthenticatedRequest,
    catchAsync,
    comparePasswords,
    generateAccessToken, generateRefreshToken,
    parseBoolean,
    QueryParams, signO2AuthState, verifyO2AuthState
} from "@backend/utils/utils";
import {logger} from "@backend/app";
import {toModDto, toUserDto, toUserDtoDynamic} from "@backend/mappers";
import {MulterSingleRequest} from "@backend/middleware/uploadImage";

import {FileService} from "@backend/services/file.service";
import {SESSION_TTL_MAP, SessionTtlType} from "@backend/config/config";
import {SessionModel, UserModel} from "@backend/database/models";
// var GoogleStrategy = require('passport-google-oauth20').Strategy;

import {Strategy as GoogleStrategy} from "passport-google-oauth20";
import passport from "passport";
import * as client from "openid-client";
import {AuthService} from "@backend/services/auth.service";
import {GoogleO2authService} from "@backend/o2auth/services/google.o2auth.service";



export type RefreshTokenPayload = {
    id: string;
    sessionId: string;
    role: EnumUserRole;
};


export class UserController {

    private readonly service: UserService = userService;
    // private readonly modService: ModService = modService;

    public getStats = catchAsync(async(req: AuthenticatedRequest, res: Response)=> {
        // const {type} = req.params;

        const stats = await this.service.getStats();

        res.status(200).json(stats);
    });

    public getAll = catchAsync(async(req: Request, res: Response) => {
        const roles = typeof req.query.roles === 'string'
            ? req.query.roles.split(',')
            : undefined;
        const data = await this.service.getAll({
            role: req.query.role as string,
            search: req.query.search as string,
            orderBy: req.query.orderBy as string,
            page: Number(req.query.page),
            limit: Number(req.query.limit),

        });
        res.json(data);
    });


    public getById = catchAsync(async(req: Request, res: Response) => {
        const { id } = req.params;

        // const { requestedFields, nestedFields } = parseFieldsQuery(
        //     req.query.fields as string | string[] | undefined,
        //     req.query.nestedFields as string | undefined
        // );

        // const populateFields = getPopulateFields(nestedFields);

        if (!id) {
            void logger.error("User ID is required", 'UserController/getById');
            res.status(400).json({message: "User ID is required"});
            return;
        }
        const user = await this.service.getById(id);
        if (!user) {
            void logger.error(`User with id={${id}} not found`, 'UserController/getById');
            res.status(404).json({message: `User with id={${id}} not found`});
            return;
        }

        const userDto = toUserDto(user);
        res.json(userDto);

    });

    public getMe = catchAsync(async(req: AuthenticatedRequest, res: Response) => {
        const {id, sessionId} = req.user;

        // const { requestedFields, nestedFields } = parseFieldsQuery(
        //     req.query.fields as string | string[] | undefined,
        //     req.query.nestedFields as string | undefined
        // );

        // const populateFields = getPopulateFields(nestedFields);

        if (!id) {
            void logger.error("User ID is required", 'UserController/getById');
            res.status(400).json({message: "User ID is required"});
            return;
        }
        const user = await this.service.getPrivateById(id);
        if (!user) {
            void logger.error(`User with id={${id}} not found`, 'UserController/getById');
            res.status(404).json({message: `User with id={${id}} not found`});
            return;
        }

        const userDto = toUserDto(user);
        res.json(userDto);

    });

    public create = catchAsync(async(req: Request, res: Response) => {
        const multerReq = req as MulterSingleRequest;
        const {username, role, mods, links, email, password} = multerReq.body
        if (!username) {
            void logger.error('Username is required', 'UserController/create');
            res.status(400).json({message: "Username is required"});
            return;
        }

        const createUserDto: CreateUserPersistenceDto = {
            username: username,
            role: role,
            password: password,
            oauth: []

            // mods: mods ? JSON.parse(mods) : [],
            // links: links ? JSON.parse(links) : [],
            // email: email ?? `${username}@mail.com`,
            // password: password ?? "h6!D%S2151Ay38§!51SDF1256$% "
        }

        await logger.info('Incoming data for creating user', 'UserController/create', createUserDto);

        const createdUser = await this.service.create(createUserDto);

        if (!createdUser) {
            void logger.error(`Failed to create user with name=${username}.`, 'UserController/create');
            res.status(400).json({
                message: `Failed to create user with name=${username}.`
            });
            return;
        }

        const avatarFile = multerReq.file as Express.Multer.File | undefined;
        const fileService = new FileService({ folderName: `users` });

        let avatarUrl = "";
        if (avatarFile) {
            avatarUrl = await fileService.uploadFile(avatarFile, createdUser._id.toString());
            await this.service.updateAvatar(createdUser._id.toString(), avatarUrl);
        }
        await logger.debug('Debug info', 'UserController/create', createdUser);

        const userDto = toUserDto({ ...createdUser, avatar: avatarUrl });

        await logger.info(`User with username={${username}} created successfully`, 'UserController/create', userDto);

        res.status(201).json({
            message: `User with username={${username}} created successfully`,
            createdUser: userDto
        });
    });

    public update = catchAsync(async(req: Request<{userId: string}, {}, UpdateUserResponseDto>, res: Response) => {
        const multerReq = req as MulterSingleRequest;
        const {userId} = req.params;
        const {username, role, links, removeAvatar} = multerReq.body
        if (!userId) {
            void logger.error("User ID is required", "UserController/update");
            res.status(400).json({message: "User ID is required"});
            return;
        }

        const avatarFile = multerReq.file as Express.Multer.File;

        const fileService = new FileService({ folderName: 'users' });

        const targetUser = await this.service.getById(userId);

        if (!targetUser) {
            void logger.error(`User with id={${userId}} not found`, "UserController/update");
            res.status(404).json({
                message: `User with id=${userId} not found`
            });
            return;
        }

        let avatarUrl = targetUser.avatar;

        if (avatarFile) {
            if (targetUser.avatar) {
                await fileService.deleteFiles([targetUser.avatar]);
            }
            avatarUrl = await fileService.uploadFile(avatarFile, userId);
        }

        else if (removeAvatar === "true" && targetUser.avatar) {
            await fileService.deleteFiles([targetUser.avatar]);
            avatarUrl = "";
        }

        let parsedLinks: any[] | undefined = undefined;


        if (links !== undefined) {
            try {
                parsedLinks = JSON.parse(links);
            } catch {
                parsedLinks = [];
            }
        }

        const updateUserDto: UpdateUserPersistenceDto = {
            username: username,
            role: role,
            avatar: avatarUrl,
            links: parsedLinks ?? []
        }

        const filteredDto = Object.fromEntries(
            Object.entries(updateUserDto).filter(([_, v]) => v !== undefined)
        );

        void logger.debug(`Create User request body`, "UserController/update", filteredDto);

        const user = await this.service.update(userId, updateUserDto);

        const userDto = toUserDto(user);
        void logger.info(`User with id={${userId}} updated successfully`, "UserController/update", userDto);
        res.status(200).json({
            message: `User with id={${userId}} updated successfully`,
            updatedUser: userDto
        });
    });



    public delete = catchAsync(async(req: Request, res: Response) => {
        const { id } = req.params;
        const {forceDelete}: QueryParams = req.query;

        const deletedUser = await this.service.delete(id, parseBoolean(forceDelete));
        if (!deletedUser) {
            void logger.error(`User with id={${id}} not found`, "UserController/delete");
            res.status(404).json({message: `User with id={${id}} not found`});
            return;
        }

        const userDto = toUserDto(deletedUser);

        void logger.error(`User with id={${id}} deleted successfully`, "UserController/delete", userDto);
        res.json({
            message: `User with id={${id}} deleted successfully`,
            deletedUser: userDto
        });
    });

    public getMods = catchAsync(async(req: Request, res: Response) => {
        const {id} = req.params;

        const mods = await this.service.getMods(id);

        const modDtos = mods.map(toModDto);


        res.json(modDtos);

    });

    //Готово
    public updateUsername = catchAsync(async (req: Request<{id: string}>, res: Response) => {
        const {id} = req.params;
        const dto: UpdateUserRequestDto['username'] = req.body;

        if (!dto) {
            void logger.error(`Username is required`, "UserController/updateUsername");
            res.status(400).json({message: 'Username is required'});
            return;
        }

        const updatedUser = await this.service.updateUsername(id, dto);
        if (!updatedUser) {
            void logger.error(`User with id={${id}} not found`, "UserController/updateUsername");
            res.status(404).json({message: `User with id={${id}} not found`});
            return;
        }

        const updatedUserDto = toUserDto(updatedUser);

        void logger.error(`Username of user with id={${id}} updated successfully`, "UserController/updateUsername", updatedUserDto);
        res.json({
            message: `Username of user with id={${id}} updated successfully`,
            updatedUser: updatedUserDto
        });
    });

    //Готово
    public updateAvatar = catchAsync(async (req: Request<{id: string}>, res: Response) => {
        const multerReq = req as MulterSingleRequest;
        const {id} = req.params;
        const {removeAvatar} = multerReq.body

        const avatarFile = multerReq.file as Express.Multer.File;

        const fileService = new FileService({ folderName: 'users' });

        const targetUser = await this.service.getById(id);

        if (!targetUser) {
            void logger.error(`User with id={${id}} not found`, "UserController/updateAvatar");
            res.status(404).json({
                message: `User with id=${id} not found`
            });
            return;
        }

        let avatarUrl = targetUser.avatar;

        if (avatarFile) {
            if (targetUser.avatar) {
                await fileService.deleteFiles([targetUser.avatar]);
            }
            avatarUrl = await fileService.uploadFile(avatarFile, id);
        }

        else if (removeAvatar === "true" && targetUser.avatar) {
            await fileService.deleteFiles([targetUser.avatar]);
            avatarUrl = "";
        }

        const updatedUser = await this.service.updateAvatar(id, avatarUrl);
        if (!updatedUser) {
            void logger.error(`User with id={${id}} not found`, 'UserController/updateAvatar');
            res.status(404).json({message: `User with id={${id}} not found`});
            return;
        }

        const updatedUserDto = toUserDto(updatedUser);

        void logger.info(`Avatar of user with id={${id}} updated successfully`, 'UserController/updateAvatar', updatedUserDto);
        res.json({
            message: `Avatar of user with id={${id}} updated successfully`,
            updatedUser: updatedUserDto
        });
    });


    public updateRole = catchAsync(async (req: Request<{id: string, role: EnumUserRole}>, res: Response) => {
        const {id} = req.params;
        const dto: UpdateUserRequestDto['role'] = req.body;

        if (!dto) {
            void logger.error(`Role is required`, 'UserController/updateRole');
            res.status(400).json({message: 'Role is required'});
            return;
        }

        const updatedUser = await this.service.updateRole(id, dto);
        if (!updatedUser) {
            void logger.error(`User with id={${id}} not found`, 'UserController/updateRole');
            res.status(404).json({message: `User with id={${id}} not found`});
            return;
        }

        const updatedUserDto = toUserDto(updatedUser);
        void logger.info(`Role of user with id={${id}} updated successfully`, 'UserController/updateRole', updatedUserDto);
        res.json({
            message: `Role of user with id={${id}} updated successfully`,
            updatedUser: updatedUserDto
        });
    });

    //Готово
    public updateLink = catchAsync(async(req: Request, res: Response) => {
        const { links }: { links: UserLinkDto[] } = req.body;
        const { id } = req.params;
        if (!Array.isArray(links)) {
            void logger.error(`Links array is required`, 'UserController/updateLinks');
            res.status(400).json({ message: 'Links array is required' });
            return;
        }

        if (!id) {
            void logger.error(`User ID is required `, 'UserController/addLink');
            res.status(400).json({message: 'User ID is required'});
            return;
        }

        const result = await this.service.updateLinks(id, links);

        void logger.info(`Links for user with id={${id}} updated successfully`, 'UserController/updateLinks');
        res.status(200).json({
            message: `Links updated successfully`,
            result: result
        });
    });

    // public addMod = catchAsync(async(req: Request, res: Response) => {
    //     const { id, modId, role } = req.params;
    //     const result = await userService.addMod(id, {modId: modId, role: role as EnumResourceRole});
    //
    //     void logger.info(`Mod with modId={${modId} to user with id={${id} added successfully`, 'UserController/addMod', result);
    //     res.status(201).json({
    //         message: `Mod with modId={${modId} to user with id={${id} added successfully`,
    //         result: result
    //     });
    //
    // });
    //
    // public removeMod = catchAsync(async(req: Request, res: Response) => {
    //     const { id, modId } = req.params;
    //     const result = await userService.removeMod(id, modId);
    //     void logger.info(`Mod with modId={${modId} from user with id={${id} removed successfully`, 'UserController/removeMod', result);
    //     res.status(200).json({
    //         message: `Mod with modId={${modId} from user with id={${id} removed successfully`,
    //         result: result
    //     });
    // });

    //========================[AUTH]========================


    public register = catchAsync(async(req: Request, res: Response) => {
        // const {username, email, password} = req.body;
        const dto = BackendSignUpSchema.parse(req.body);

        await logger.debug(`Register body: ${dto}`, 'AuthController/register');

        const existUser = await this.service.getByUsernameOrEmail(dto.username, dto.email);

        if (existUser) {
            void logger.error(`A user with this username=${dto.username} or email=${dto.email} already exists`, 'UserController/register');
            res.status(400).json({message: 'A user with this username or email already exists'});
            return;
        }

        const salt = crypto.randomBytes(16);

        const hashedPassword = await argon2.hash(dto.password, {
            type: argon2.argon2id,   // тип Argon2id (защита от GPU и side-channel атак)
            memoryCost: 2 ** 16,     // 65536 KiB (~64 MB) памяти для хэширования
            timeCost: 3,             // количество итераций
            parallelism: 1,           // количество потоков (1 поток для Node.js)
            salt: salt,           // длина соли в байтах
        });

        const createdUser: SignUpRequestDto = {
            username: dto.username,
            password: hashedPassword
        }

        const fields = ["id", "username", "role", "avatar"];
        if (dto.email) {
            createdUser.email = dto.email;
            fields.push("email");
        }

        const registeredUser = await this.service.register(createdUser);

        const registeredUserDto = toUserDtoDynamic(registeredUser, {requestedFields: fields});

        void logger.info(`User with username={${dto.username}} registered successfully`, 'UserController/register', registeredUserDto);
        res.status(200).json({
            message: `User with username={${dto.username}} registered successfully`,
            registeredUser: registeredUserDto
        });
    });

    public login = catchAsync(async(req: Request<{}, any, SignInFormValues>, res: Response<SignInResponseDto | ErrorResponseDto>) => {
        const dto = SignInRequestSchema.parse(req.body);

        const result = await AuthService.loginLocal({
            usernameOrEmail: dto.usernameOrEmail,
            password: dto.password,
            rememberMe: dto.rememberMe,
            req
        });

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            path: "/",
            maxAge: result.refreshTtl
        });

        res.cookie("accessToken", result.accessToken, {
            httpOnly: true,
            sameSite: "lax",
            secure: false
        });

        const userDto = toUserDtoDynamic(result.user, {requestedFields:  ["id", "username", "role", "avatar"]});

        res.json({
            message: "Login successful",
            authorizedUser: userDto as SlimUserDto,
            accessToken: result.accessToken,
            sessionId: result.sessionId
        });

    });

    public logout = catchAsync(async(req: Request, res: Response<LogoutResponseDto>): Promise<void>  => {
        const refreshToken = req.cookies.refreshToken;

        const result = await AuthService.logout(refreshToken);

        res.clearCookie('refreshToken');

        res.status(200).json({ message: "Logged out successfully" });

        await logger.info(
            `User logged out: ${result.userId}`,
            'AuthController/logout'
        );
    });

    public logoutAll = catchAsync(async (req: AuthenticatedRequest, res: Response<LogoutAllResponseDto>) => {
        const userId = req.user.id;

        console.log("userId: ", userId);

        const result = await SessionModel.updateMany({ userId }, { revoked: true });

        console.log(result);
        res.clearCookie("refreshToken");
        res.status(200).json({ message: "Logged out from all devices" });
    });

    public refreshAccessToken = catchAsync(async (req: Request, res: Response) => {
        const oldRefreshToken = req.cookies.refreshToken;
        if (!oldRefreshToken) {
            res.status(401).json({ message: "Refresh token is required" });
            return;
        }

        const result = await AuthService.refreshSession({
            refreshToken: oldRefreshToken,
            req
        });

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            path: "/",
            maxAge: result.refreshTtl
        });

        res.cookie("accessToken", result.accessToken, {
            httpOnly: true,
            sameSite: "lax",
            secure: false
        });

        const decoded = jwt.verify(
            oldRefreshToken,
            process.env.JWT_SECRET!
        ) as RefreshTokenPayload;
        const user = await this.service.getById(
            decoded.id
        );

        res.json({
            message: "Refreshed successfully",
            accessToken: result.accessToken,
            sessionId: result.sessionId,
            authorizedUser: user
        });
    });

    public getAllUserSessions = catchAsync(async (req: AuthenticatedRequest, res: Response<SessionListResponseDto>) => {
        const userId = req.user.id;
        const currentSessionId = req.user.sessionId;
        const data = await this.service.getAllUserSessions({
            page: Number(req.query.page),
            limit: Number(req.query.limit),
            userId: userId as string,
            revoke: req.query.revoke as string
        }, currentSessionId);

        console.log("currentSessionId: ", currentSessionId);

        // const sessionsDto = data.items.map(s => {
        //     console.log(s.sessionId === currentSessionId);
        //     return SessionBaseSchema.parse({
        //         ...s,
        //         isCurrent: s.sessionId === currentSessionId,
        //         // Zod сам приведет типы, если схема настроена через z.coerce
        //     });
        // });

        res.status(200).json(data);
    });

    public deleteUserSession = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
        const userId = req.user.id;
        const {sessionId} = req.params;

        console.log("req.user: ", req.user);

        if (!sessionId) {
            res.status(400).json({ message: "SessionId is required" });
            return;
        }

        const result = await AuthService.revokeSession(sessionId, userId);

        if (result.matchedCount === 0) {
            res.status(404).json({ message: "Session not found or not yours" });
            return;
        }

        if (sessionId === req.user.sessionId) {
            res.clearCookie('refreshToken');
        }

        res.status(200).json({ message: "Session closed successfully" });
    });
}