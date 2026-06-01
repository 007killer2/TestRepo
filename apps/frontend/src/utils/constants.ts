
    //window.location.hostname === 'localhost' ? "http://192.168.2.48:3000" : 'http://84.184.9.88:3000';


export const env = import.meta.env.VITE_ENV;
console.log("Environment:", env);


export const BACKEND_URL = "";
console.log("API:", BACKEND_URL);

export const FIELDS = {
    // ---- AUTHORS ----
    authorBase: ['id', 'username', 'avatar', 'role'],
    authorFull: ['id', 'username', 'avatar', 'role', 'mods', 'links', 'createdAt', 'updatedAt'],

    // ---- MODS ----
    modBase: ['id', 'modId', 'modName', 'images'],
    modWithMeta: ['id', 'modId', 'modName', 'images', 'versions', 'createdAt', 'updatedAt'],
    modFull: ['id', 'modId', 'modName', 'images', 'price', 'desc', 'versions', 'dependencies', 'authors', 'contents', 'createdAt', 'updatedAt'],//['id', 'modId', 'modName', 'images', 'versions', 'price', 'contents', 'authors', 'createdAt', 'updatedAt'],

    // ---- CONTENTS ----
    contentBase: ['id', 'title', 'contentType', 'modId', 'images'],
    contentWithMeta: ['id', 'title', 'contentType', 'modId', 'images', 'createdAt', 'updatedAt'],
    contentFull: ['id', 'title', 'contentType', 'modId', 'desc', 'price', 'images', 'createdAt', 'updatedAt'],
} as const;