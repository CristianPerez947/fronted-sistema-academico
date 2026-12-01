import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import type { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { finalize } from 'rxjs';
import { MenuComponent } from '../../menu/menu.component';
import { CursoReporte } from '../../models/curso';
import { CursoService } from '../../services/curso-service';

@Component({
  selector: 'app-reporte-curso',
  imports: [BaseChartDirective, MatButtonModule, MatToolbarModule, MenuComponent],
  templateUrl: './reporte-curso.html',
  styleUrl: './reporte-curso.css',
})
export class ReporteCurso {
  private readonly cursoService = inject(CursoService);
  private readonly destroyRef = inject(DestroyRef);

  readonly reporte = signal<CursoReporte | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');

  readonly total = computed(() =>
    this.reporte()?.porNivel.reduce((total, fila) => total + fila.cantidad, 0) ?? 0,
  );

  readonly datosPorNivel = computed<ChartData<'doughnut'>>(() => {
    const niveles = this.reporte()?.porNivel ?? [];
    return {
      labels: niveles.map(fila => fila.etiqueta),
      datasets: [{
        label: 'Cursos',
        data: niveles.map(fila => fila.cantidad),
        backgroundColor: ['#414eac', '#107868', '#b15228', '#78549e', '#24608b'],
      }],
    };
  });

  readonly datosPorArea = computed<ChartData<'bar'>>(() => {
    const areas = this.reporte()?.porArea ?? [];
    return {
      labels: areas.map(fila => fila.etiqueta),
      datasets: [{
        label: 'Cursos',
        data: areas.map(fila => fila.cantidad),
        backgroundColor: '#414eac',
        borderRadius: 4,
      }],
    };
  });

  readonly opcionesNivel: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };

  readonly opcionesArea: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: { legend: { display: false } },
    scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
  };

  constructor() {
    afterNextRender(() => this.cargarReporte());
  }

  cargarReporte(): void {
    this.cargando.set(true);
    this.error.set('');

    this.cursoService.obtenerReporte().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargando.set(false)),
    ).subscribe({
      next: reporte => this.reporte.set(reporte),
      error: ({ status }) => {
        this.error.set(status === 401 || status === 403
          ? 'Inicia sesión con una cuenta que tenga acceso a Gestión Cursos.'
          : 'No se pudo cargar el reporte de cursos.');
      },
    });
  }
}
