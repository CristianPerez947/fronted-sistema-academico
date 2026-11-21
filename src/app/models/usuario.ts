/** Lo que se envía al backend: usuario + ids de roles (tabla usuario_has_rol). */
export interface UsuarioRegistro {

    nombres: string;
    apellidos: string;
    dni: string;
    login: string;
    password: string;
    correo: string;
    fechaNacimiento: string;   // formato yyyy-MM-dd
    direccion: string;
    idRoles: number[];
}
