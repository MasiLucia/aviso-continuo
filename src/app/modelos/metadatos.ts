/** Metadatos simulados; inspirados en credenciales de contenido, sin implementar C2PA. */
export interface MetadatosContenido {
  readonly generadoPorIA: boolean;
  readonly tipoContenido: string;
  readonly proveedor: string;
  readonly responsableDespliegue: string;
  readonly fechaGeneracion: string;
  readonly imitaPersonaReal: boolean;
  readonly firma: {
    readonly algoritmo: string;
    readonly valor: string;
    readonly selloTiempo: string;
  };
  readonly aviso: string;
}
