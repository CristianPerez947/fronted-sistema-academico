export interface CursoRegistro {
  codigoCurso: string;
  nombre: string;
  nivel: { idDataCatalogo: number };
  areaCurso: { idDataCatalogo: number };
  creditos: number;
  estado: '1' | '0';
}

export interface CursoRegistrado {
  idCurso: number;
}

export interface CursoConsulta {
  idCurso: number;
  codigoCurso: string;
  nombre: string;
  nivel: string;
  areaCurso: string;
  creditos: number | null;
  estado: string | null;
}

export interface CursoCantidad {
  etiqueta: string;
  cantidad: number;
}

export interface CursoReporte {
  porNivel: CursoCantidad[];
  porArea: CursoCantidad[];
}
