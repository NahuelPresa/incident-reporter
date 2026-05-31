import { z } from 'zod';

// Esquema de validación para el formulario de incidentes
export const incidentSchema = z.object({
  // ID autogenerado
  id: z.string().optional(),
  
  // Estado del reporte
  status: z.enum(['Borrador', 'Enviado', 'Aprobado']).default('Borrador'),
  
  // Datos generales
  application: z.string().min(1, 'El nombre de la aplicación es requerido'),
  incidentType: z.enum(['Bug', 'Error', 'Mejora', 'Modificación', 'Requerimiento funcional']),
  priority: z.enum(['Baja', 'Media', 'Alta', 'Crítica']),
  severity: z.enum(['Minor', 'Major', 'Blocker']),
  affectedModule: z.string().min(1, 'El módulo afectado es requerido'),
  version: z.string().min(1, 'La versión es requerida'),
  environment: z.enum(['Producción', 'QA', 'Desarrollo', 'UAT']),
  incidentDateTime: z.string().min(1, 'La fecha y hora son requeridas'),
  reportingUser: z.string().min(1, 'El usuario que reporta es requerido'),
  clientProject: z.string().min(1, 'El cliente/proyecto es requerido'),
  
  // Descripción del problema
  functionalDescription: z.string().min(10, 'La descripción funcional debe tener al menos 10 caracteres'),
  stepsToReproduce: z.string().min(10, 'Los pasos para reproducir deben tener al menos 10 caracteres'),
  expectedResult: z.string().min(10, 'El resultado esperado debe tener al menos 10 caracteres'),
  actualResult: z.string().min(10, 'El resultado actual debe tener al menos 10 caracteres'),
  businessImpact: z.string().min(10, 'El impacto en el negocio debe tener al menos 10 caracteres'),
  
  // Base de datos y SQL
  isDatabaseRelated: z.boolean().default(false),
  databaseEngine: z.enum(['SQL Server', 'PostgreSQL', 'MySQL', 'Oracle', 'MongoDB']).optional(),
  mainSqlQuery: z.string().optional(),
  relatedSqlQueries: z.string().optional(),
  technicalObservations: z.string().optional(),
  
  // Campos adicionales
  estimatedImpact: z.string().optional(),
  implementationRisk: z.enum(['Bajo', 'Medio', 'Alto']).default('Bajo'),
  workaround: z.string().optional(),
  additionalComments: z.string().optional(),
});

export type IncidentFormData = z.infer<typeof incidentSchema>;
