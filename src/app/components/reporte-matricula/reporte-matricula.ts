import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import type { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { finalize } from 'rxjs';
import { MenuComponent } from '../../menu/menu.component';
import { MatriculaReporte } from '../../models/matricula';
import { MatriculaService } from '../../services/matricula-service';

@Component({
  selector: 'app-reporte-matricula',
  imports: [BaseChartDirective, MatButtonModule, MatToolbarModule, MenuComponent],
  templateUrl: './reporte-matricula.html',
  styleUrl: './reporte-matricula.css',
})
export class ReporteMatricula {
  private readonly matriculaService = inject(MatriculaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly reporte = signal<MatriculaReporte | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');

  readonly total = computed(() =>
    this.reporte()?.porEstado.reduce((total, fila) => total + fila.cantidad, 0) ?? 0,
  );

  readonly datosPorEstado = computed<ChartData<'doughnut'>>(() => {
    const estados = this.reporte()?.porEstado ?? [];
    return {
      labels: estados.map(fila => fila.etiqueta),
      datasets: [{
        label: 'Matrículas',
        data: estados.map(fila => fila.cantidad),
        backgroundColor: ['#414eac', '#107868', '#b15228', '#78549e', '#24608b'],
      }],
    };
  });

  readonly datosPorPeriodo = computed<ChartData<'bar'>>(() => {
    const periodos = this.reporte()?.porPeriodo ?? [];
    return {
      labels: periodos.map(fila => fila.etiqueta),
      datasets: [{
        label: 'Matrículas',
        data: periodos.map(fila => fila.cantidad),
        backgroundColor: '#414eac',
        borderRadius: 4,
      }],
    };
  });

  readonly opcionesEstado: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };

  readonly opcionesPeriodo: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  };

  constructor() {
    afterNextRender(() => this.cargarReporte());
  }

  cargarReporte(): void {
    this.cargando.set(true);
    this.error.set('');

    this.matriculaService.obtenerReporte().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargando.set(false)),
    ).subscribe({
      next: reporte => this.reporte.set(reporte),
      error: ({ status }) => {
        this.error.set(status === 401 || status === 403
          ? 'Inicia sesión con una cuenta que tenga acceso a Matrícula.'
          : 'No se pudo cargar el reporte de matrículas.');
      },
    });
  }
}
