import {Navigate, Route, Routes} from "react-router-dom";
import {ROUTES} from "@frontend/routes/routes";

import {ProtectedRoute, PublicOnlyRoute} from "src/components/layouts";
import {
    Cart,
    ContentPage,
    ContentsPage, DevPage,
    Home,
    ModPage,
    ModsPage,
    NotFound,
    SignIn,
    SignUp, UserProfile
} from "@frontend/pages/public";
import {Overview} from "@frontend/pages/public/User/UserProfile/Overview";
import {PluginsOverview} from "@frontend/pages/public/User/UserProfile/PluginsOverview";

import {SecurityOverview} from "@frontend/pages/public/User/UserProfile/SecurityOverview";
import {EditProfile} from "@frontend/pages/public/User/UserProfile/EditProfile";
import {AdminPanel} from "@frontend/pages/admin/AdminPanel";
import {Dashboard} from "@frontend/pages/admin";
import {EditResource} from "@frontend/pages/public/User/UserProfile";
import {Overview as AdminUsersOverview, ListPage as AdminUsersListPage, EditPage as AdminEditUserPage} from "@frontend/pages/admin/Users";
import {Overview as AdminResourcesOverview, ListPage as AdminResourcesListPage, EditPage as AdminEditResourcePage} from "@frontend/pages/admin/Resources";

import {Overview as AdminContentsOverview, ListPage as AdminContentsListPage, EditPage as AdminEditContentPage} from "@frontend/pages/admin/Contents";

import {Overview as UserContentsOverview, ListPage as UserListPage, EditPage as UserEditContentPage} from "@frontend/pages/public/User/UserProfile/Contents";
import {Overview as UserResourcesOverview, ListPage as UserResourcesListPage} from "@frontend/pages/public/User/UserProfile/Resources";
export const MainRouter = () => {
    return (
        <Routes>
            {/* Неизвестные пути → главная */}
            <Route path="*" element={<Navigate to={ROUTES.HOME.path} />} />

            {/* Только для неавторизованных */}
            <Route element={<PublicOnlyRoute />}>
                <Route path={ROUTES.SIGNIN.path} element={<SignIn />} />
                <Route path={ROUTES.SIGNUP.path} element={<SignUp />} />
            </Route>

            {/* Публичные маршруты */}
            <Route path={ROUTES.HOME.path}               element={<Home />} />
            <Route path={ROUTES.RESOURCES.ROOT.path}     element={<ModsPage />} />
            <Route path={ROUTES.RESOURCES.CATEGORY.path} element={<ModPage />} />
            <Route path={ROUTES.RESOURCES.CONTENT.path}  element={<ContentPage />} />
            <Route path={ROUTES.CONTENTS.ROOT.path}      element={<ContentsPage />} />
            <Route path={ROUTES.CONTENTS.DETAIL.path}    element={<ContentPage />} />
            <Route path={ROUTES.CART.path}               element={<Cart />} />
            <Route path={ROUTES.DEV.path}               element={<DevPage />} />
            <Route path={ROUTES.NOT_FOUND.path}          element={<NotFound />} />

            {/* Профиль — вложенные маршруты через relTo() */}
            <Route path={ROUTES.PROFILE.ROOT.path} element={<UserProfile />}>
                <Route index element={<Navigate to={ROUTES.PROFILE.OVERVIEW.relTo(ROUTES.PROFILE.ROOT)} replace/>}/>
                <Route path={ROUTES.PROFILE.OVERVIEW.relTo(ROUTES.PROFILE.ROOT)} element={<Overview />} />
                <Route path={ROUTES.PROFILE.SECURITY.relTo(ROUTES.PROFILE.ROOT)}           element={<SecurityOverview />} />
                <Route path={ROUTES.PROFILE.EDIT.relTo(ROUTES.PROFILE.ROOT)}               element={<EditProfile />} />
                <Route path={ROUTES.PROFILE.RESOURCES.ROOT.relTo(ROUTES.PROFILE.ROOT)}     element={<UserResourcesListPage />} />
                <Route path={ROUTES.PROFILE.RESOURCES.OVERVIEW.relTo(ROUTES.PROFILE.ROOT)}  element={<UserResourcesOverview />} />
                <Route path={ROUTES.PROFILE.CONTENTS.ROOT.relTo(ROUTES.PROFILE.ROOT)} element={<UserListPage />} />
                <Route path={ROUTES.PROFILE.CONTENTS.OVERVIEW.relTo(ROUTES.PROFILE.ROOT)} element={<UserContentsOverview />} />
                <Route path={ROUTES.PROFILE.CONTENTS.EDIT.relTo(ROUTES.PROFILE.ROOT)} element={<UserEditContentPage />} />
                <Route path={ROUTES.PROFILE.RESOURCES.SCRIPTS.relTo(ROUTES.PROFILE.ROOT)} element={<NotFound messageObj={{
                    header: "Страница со скриптами не найдена",
                    message: "На данный момент этот раздел находится в разработке",
                    message2: "Повторите попытку позже"

                }} withoutLayout />} />
                <Route path={ROUTES.PROFILE.RESOURCES.SHADERS.relTo(ROUTES.PROFILE.ROOT)} element={<NotFound withoutLayout/>} />
                <Route path={ROUTES.PROFILE.RESOURCES.CONFIGS.relTo(ROUTES.PROFILE.ROOT)} element={<NotFound withoutLayout/>} />
                <Route path={ROUTES.PROFILE.RESOURCES.MAPS.relTo(ROUTES.PROFILE.ROOT)} element={<NotFound withoutLayout/>} />
                <Route path={ROUTES.PROFILE.RESOURCES.EDIT.relTo(ROUTES.PROFILE.ROOT)}               element={<EditResource />} />
            </Route>

            {/* Только для админа */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} allowedUsers={['007killer2']} />}>
                <Route path={ROUTES.ADMIN.ROOT.path} element={<AdminPanel />}>
                    <Route
                        index
                        element={<Navigate to={ROUTES.ADMIN.DASHBOARD.relTo(ROUTES.ADMIN.ROOT)} replace />}
                    />
                    {/*<Route path={ROUTES.ADMIN.DASHBOARD.relTo(ROUTES.ADMIN.ROOT)}        element={<Dashboard />} />*/}
                    {/*<Route path={ROUTES.ADMIN.USERS.ROOT.relTo(ROUTES.ADMIN.ROOT)}       element={<UsersPage />} />*/}
                    {/*<Route path={ROUTES.ADMIN.MODS.ROOT.relTo(ROUTES.ADMIN.ROOT)}        element={<AdminModsPage />} />*/}
                    {/*<Route path={ROUTES.ADMIN.CONTENTS.ROOT.relTo(ROUTES.ADMIN.ROOT)}    element={<AdminContentsPage />} />*/}
                    {/*<Route path={ROUTES.ADMIN.USERS.EDIT.relTo(ROUTES.ADMIN.ROOT)}       element={<EditUserPage />} />*/}
                    {/*<Route path={ROUTES.ADMIN.MODS.EDIT.relTo(ROUTES.ADMIN.ROOT)}        element={<EditModPage />} />*/}
                    {/*<Route path={ROUTES.ADMIN.CONTENTS.EDIT.relTo(ROUTES.ADMIN.ROOT)}    element={<EditContentPage />} />*/}


                    <Route index element={<Navigate to={ROUTES.ADMIN.DASHBOARD.relTo(ROUTES.ADMIN.ROOT)} replace/>}/>
                    <Route path={ROUTES.ADMIN.DASHBOARD.relTo(ROUTES.ADMIN.ROOT)} element={<Dashboard />} />
                    {/*<Route path={ROUTES.ADMIN.SECURITY.relTo(ROUTES.PROFILE.ROOT)}           element={<SecurityOverview />} />*/}
                    {/*<Route path={ROUTES.ADMIN.EDIT.relTo(ROUTES.PROFILE.ROOT)}               element={<EditProfile />} />*/}
                    <Route path={ROUTES.ADMIN.USERS.OVERVIEW.relTo(ROUTES.ADMIN.ROOT)}       element={<AdminUsersOverview />} />
                    <Route path={ROUTES.ADMIN.USERS.ROOT.relTo(ROUTES.ADMIN.ROOT)}       element={<AdminUsersListPage />} />

                    <Route path={ROUTES.ADMIN.USERS.EDIT.relTo(ROUTES.ADMIN.ROOT)}       element={<AdminEditUserPage />} />
                    <Route path={ROUTES.ADMIN.RESOURCES.OVERVIEW.relTo(ROUTES.ADMIN.ROOT)}     element={<AdminResourcesOverview />} />
                    <Route path={ROUTES.ADMIN.RESOURCES.ROOT.relTo(ROUTES.ADMIN.ROOT)}     element={<AdminResourcesListPage />} />
                    <Route path={ROUTES.ADMIN.RESOURCES.PLUGINS.relTo(ROUTES.ADMIN.ROOT)}  element={<PluginsOverview />} />
                    <Route path={ROUTES.ADMIN.RESOURCES.SCRIPTS.relTo(ROUTES.ADMIN.ROOT)} element={<NotFound messageObj={{
                        header: "Страница со скриптами не найдена",
                        message: "На данный момент этот раздел находится в разработке",
                        message2: "Повторите попытку позже"

                    }} withoutLayout />} />
                    <Route path={ROUTES.ADMIN.RESOURCES.SHADERS.relTo(ROUTES.ADMIN.ROOT)} element={<NotFound withoutLayout/>} />
                    <Route path={ROUTES.ADMIN.RESOURCES.CONFIGS.relTo(ROUTES.ADMIN.ROOT)} element={<NotFound withoutLayout/>} />
                    <Route path={ROUTES.ADMIN.RESOURCES.MAPS.relTo(ROUTES.ADMIN.ROOT)} element={<NotFound withoutLayout/>} />
                    <Route path={ROUTES.ADMIN.RESOURCES.EDIT.relTo(ROUTES.ADMIN.ROOT)}               element={<AdminEditResourcePage />} />
                    <Route path={ROUTES.ADMIN.CONTENTS.ROOT.relTo(ROUTES.ADMIN.ROOT)} element={<AdminContentsListPage />} />
                    <Route path={ROUTES.ADMIN.CONTENTS.OVERVIEW.relTo(ROUTES.ADMIN.ROOT)} element={<AdminContentsOverview />} />
                    <Route path={ROUTES.ADMIN.CONTENTS.EDIT.relTo(ROUTES.ADMIN.ROOT)}    element={<AdminEditContentPage />} />
                    {/* Неизвестные пути в админке → дашборд */}
                    <Route
                        path="*"
                        element={<Navigate to={ROUTES.ADMIN.DASHBOARD.relTo(ROUTES.ADMIN.ROOT)} replace />}
                    />
                </Route>
            </Route>
        </Routes>
    )
}


