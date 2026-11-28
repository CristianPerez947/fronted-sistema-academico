export interface EstudianteMatricula {
  idEstudiante: number;
  codigoEstudiante: string;
  usuario: { nombreCompleto: string };
}

export interface SeccionMatricula {
  idSeccion: number;
  aula: string;
  curso: { nombre: string };
  periodo: { descripcion: string };
}

export interface EstadoMatricula {
  idDataCatalogo: number;
  descripcion: string;
}

export interface MatriculaRegistro {
  estudiante: { idEstudiante: number };
  seccion: { idSeccion: number };
  estadoMatricula: { idDataCatalogo: number };
  fechaMatricula?: string;
  montoPago?: number;
}

export interface MatriculaRegistrada {
  idMatricula: number;
}

export interface MatriculaConsulta {
  idMatricula: number;
  codigoEstudiante: string;
  nombreEstudiante: string;
  curso: string;
  aula: string;
  periodo: string;
  estado: string;
  fechaMatricula: string | null;
  montoPago: number | null;
}

export interface MatriculaCantidad {
  etiqueta: string;
  cantidad: number;
}

export interface MatriculaReporte {
  porEstado: MatriculaCantidad[];
  porPeriodo: MatriculaCantidad[];
}
