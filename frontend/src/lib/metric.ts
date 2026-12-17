// Etiquetas visibles de la métrica en UN solo lugar (espejo de src/shared/metric.ts).
// Si Rappi aclara otra interpretación, se cambian aquí en 1 minuto.
export const METRICA = {
  nombre: "Índice de tiendas visibles",
  descripcion: "Nivel muestreado cada 10 s, agregado en ventana móvil de 5 min.",
  unidad: "índice",
  // Nunca presentar como "número de tiendas de Rappi".
  aclaracion:
    "No es el número de tiendas de Rappi: es un índice de disponibilidad (ventana móvil 5 min).",
} as const;

export const TZ = "America/Bogota";
