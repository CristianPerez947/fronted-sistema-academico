export interface UsuarioEstudiante {
  idUsuario: number;
  nombreCompleto: string;
}

export type EstadoEstudiante = '1' | '0';

export interface EstudianteRegistro {
  codigoEstudiante: string;
  usuario: { idUsuario: number };
  carreraCatalogo: { idDataCatalogo: number };
  carrera?: string;
  estado: EstadoEstudiante;
}

export interface EstudianteConsulta {
  idEstudiante: number;
  codigoEstudiante: string;
  nombreEstudiante: string;
  carrera: string;
  estado: string | null;
}

export interface EstudianteCantidad {
  etiqueta: string;
  cantidad: number;
}

export interface EstudianteReporte {
  porCarrera: EstudianteCantidad[];
  porEstado: EstudianteCantidad[];
}
