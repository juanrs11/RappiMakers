// Etiquetas visibles de la métrica. Único lugar para ajustarlas si Rappi aclara
// otra interpretación (ver DECISIONS D1). NUNCA presentar como "número de tiendas".

export const METRIC = {
  id: "synthetic_monitoring_visible_stores",
  // Nombre corto para ejes y KPIs.
  nombre: "Índice de tiendas visibles",
  // Explicación honesta de qué es el número.
  descripcion:
    "Índice de disponibilidad de tiendas, acumulado en ventana móvil de 5 min. " +
    "No es un conteo de tiendas de Rappi ni de cambios online/offline.",
  unidad: "índice",
  ventanaMovilMin: 5,
  zonaHoraria: "America/Bogota",
} as const;
