'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { incidentSchema, IncidentFormData } from '@/lib/schema';
import { Upload, FileText, Video, Image, Database, Download, RotateCcw, Bug, AlertTriangle, Clock } from 'lucide-react';

// Componente para subir archivos
const FileUploader = ({ files, onFilesChange, label, accept }: {
  files: File[];
  onFilesChange: (files: File[]) => void;
  label: string;
  accept?: string;
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    onFilesChange([...files, ...newFiles]);
  };

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    onFilesChange(newFiles);
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) return <Image className="w-4 h-4" />;
    if (['mp4', 'webm', 'avi'].includes(extension || '')) return <Video className="w-4 h-4" />;
    if (['sql'].includes(extension || '')) return <Database className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-gray-400 transition-colors">
        <input
          type="file"
          multiple
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          id={`file-upload-${label}`}
        />
        <label
          htmlFor={`file-upload-${label}`}
          className="flex flex-col items-center cursor-pointer"
        >
          <Upload className="w-8 h-8 text-gray-400 mb-2" />
          <span className="text-sm text-gray-600">Agregar archivos...</span>
        </label>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                {getFileIcon(file.name)}
                <div>
                  <p className="text-sm font-medium text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeFile(index)}
                className="text-red-500 hover:text-red-700 text-sm"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Componente principal
export default function IncidentCard() {
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<IncidentFormData>({
    resolver: zodResolver(incidentSchema) as any,
    defaultValues: {
      id: `INC-${Date.now().toString(36).toUpperCase()}`,
      status: 'Borrador',
      priority: 'Media',
      severity: 'Major',
      environment: 'Producción',
      implementationRisk: 'Bajo',
      isDatabaseRelated: false,
    }
  });

  const isDatabaseRelated = watch('isDatabaseRelated');

  const generatePDF = async (data: IncidentFormData) => {
    setIsGeneratingPDF(true);
    try {
      const jsPDF = (await import('jspdf')).default;
      
      const pdf = new jsPDF();
      
      // Configuración inicial
      pdf.setFontSize(20);
      pdf.text('Reporte de Incidencia', 20, 20);
      
      pdf.setFontSize(12);
      pdf.text(`ID: ${data.id}`, 20, 35);
      pdf.text(`Estado: ${data.status}`, 20, 45);
      pdf.text(`Prioridad: ${data.priority}`, 20, 55);
      pdf.text(`Severidad: ${data.severity}`, 20, 65);
      
      // Datos generales
      pdf.setFontSize(14);
      pdf.text('Datos Generales', 20, 85);
      pdf.setFontSize(10);
      
      let yPosition = 95;
      const generalData = [
        `Aplicación: ${data.application}`,
        `Tipo de Incidencia: ${data.incidentType}`,
        `Módulo Afectado: ${data.affectedModule}`,
        `Versión: ${data.version}`,
        `Ambiente: ${data.environment}`,
        `Fecha y Hora: ${data.incidentDateTime}`,
        `Usuario que Reporta: ${data.reportingUser}`,
        `Cliente/Proyecto: ${data.clientProject}`,
      ];
      
      generalData.forEach(item => {
        pdf.text(item, 20, yPosition);
        yPosition += 8;
      });
      
      // Descripción del problema
      pdf.setFontSize(14);
      pdf.text('Descripción del Problema', 20, yPosition + 10);
      pdf.setFontSize(10);
      yPosition += 20;
      
      const problemData = [
        `Descripción Funcional: ${data.functionalDescription}`,
        `Pasos para Reproducir: ${data.stepsToReproduce}`,
        `Resultado Esperado: ${data.expectedResult}`,
        `Resultado Actual: ${data.actualResult}`,
        `Impacto en el Negocio: ${data.businessImpact}`,
      ];
      
      problemData.forEach(item => {
        const lines = pdf.splitTextToSize(item, 170);
        lines.forEach((line: string) => {
          if (yPosition > 270) {
            pdf.addPage();
            yPosition = 20;
          }
          pdf.text(line, 20, yPosition);
          yPosition += 6;
        });
        yPosition += 4;
      });
      
      // Base de datos si está relacionado
      if (data.isDatabaseRelated) {
        if (yPosition > 250) {
          pdf.addPage();
          yPosition = 20;
        }
        
        pdf.setFontSize(14);
        pdf.text('Base de Datos', 20, yPosition + 10);
        pdf.setFontSize(10);
        yPosition += 20;
        
        const dbData = [
          `Motor de BD: ${data.databaseEngine}`,
          `Consulta SQL Principal: ${data.mainSqlQuery || 'N/A'}`,
          `Observaciones Técnicas: ${data.technicalObservations || 'N/A'}`,
        ];
        
        dbData.forEach(item => {
          const lines = pdf.splitTextToSize(item, 170);
          lines.forEach((line: string) => {
            if (yPosition > 270) {
              pdf.addPage();
              yPosition = 20;
            }
            pdf.text(line, 20, yPosition);
            yPosition += 6;
          });
        });
      }
      
      // Archivos adjuntos
      if (attachedFiles.length > 0) {
        if (yPosition > 250) {
          pdf.addPage();
          yPosition = 20;
        }
        
        pdf.setFontSize(14);
        pdf.text('Archivos Adjuntos', 20, yPosition + 10);
        pdf.setFontSize(10);
        yPosition += 20;
        
        attachedFiles.forEach(file => {
          pdf.text(`• ${file.name} (${(file.size / 1024).toFixed(2)} KB)`, 20, yPosition);
          yPosition += 8;
        });
      }
      
      // Descargar el PDF
      pdf.save(`incidente-${data.id}.pdf`);
      
    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Error al generar el PDF. Por favor, intente nuevamente.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const onSubmit = (data: IncidentFormData) => {
    generatePDF(data);
  };

  const resetForm = () => {
    setAttachedFiles([]);
    // Resetear el formulario
    setValue('application', '');
    setValue('incidentType', 'Bug');
    setValue('priority', 'Media');
    setValue('severity', 'Major');
    setValue('affectedModule', '');
    setValue('version', '');
    setValue('environment', 'Producción');
    setValue('incidentDateTime', '');
    setValue('reportingUser', '');
    setValue('clientProject', '');
    setValue('functionalDescription', '');
    setValue('stepsToReproduce', '');
    setValue('expectedResult', '');
    setValue('actualResult', '');
    setValue('businessImpact', '');
    setValue('isDatabaseRelated', false);
    setValue('databaseEngine', 'SQL Server');
    setValue('mainSqlQuery', '');
    setValue('relatedSqlQueries', '');
    setValue('technicalObservations', '');
    setValue('implementationRisk', 'Bajo');
    setValue('workaround', '');
    setValue('additionalComments', '');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reporte de Incidencia</h1>
          <p className="text-gray-600">Sistema de reporte de incidentes técnicos y funcionales</p>
        </div>

        {/* Card Principal */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Header de la tarjeta */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200">
              <div className="flex items-center space-x-3 mb-4 sm:mb-0">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Bug className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Reporte de Incidencia</h2>
                  <p className="text-sm text-gray-500">ID: {watch('id')}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <select {...register('status')} className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="Borrador">Borrador</option>
                  <option value="Enviado">Enviado</option>
                  <option value="Aprobado">Aprobado</option>
                </select>
                <select {...register('priority')} className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="Baja">Baja</option>
                  <option value="Media">Media</option>
                  <option value="Alta">Alta</option>
                  <option value="Crítica">Crítica</option>
                </select>
                <select {...register('severity')} className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="Minor">Minor</option>
                  <option value="Major">Major</option>
                  <option value="Blocker">Blocker</option>
                </select>
              </div>
            </div>

            {/* Detalles Generales */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
                Detalles Generales
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Aplicación</label>
                  <input
                    type="text"
                    {...register('application')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nombre de la aplicación"
                  />
                  {errors.application && <p className="text-red-500 text-xs mt-1">{errors.application.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Incidencia</label>
                  <select
                    {...register('incidentType')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Bug">Bug</option>
                    <option value="Error">Error</option>
                    <option value="Mejora">Mejora</option>
                    <option value="Modificación">Modificación</option>
                    <option value="Requerimiento funcional">Requerimiento funcional</option>
                  </select>
                  {errors.incidentType && <p className="text-red-500 text-xs mt-1">{errors.incidentType.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Módulo Afectado</label>
                  <input
                    type="text"
                    {...register('affectedModule')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Módulo o funcionalidad"
                  />
                  {errors.affectedModule && <p className="text-red-500 text-xs mt-1">{errors.affectedModule.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Versión</label>
                  <input
                    type="text"
                    {...register('version')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ej: v2.1.0"
                  />
                  {errors.version && <p className="text-red-500 text-xs mt-1">{errors.version.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ambiente</label>
                  <select
                    {...register('environment')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Producción">Producción</option>
                    <option value="QA">QA</option>
                    <option value="Desarrollo">Desarrollo</option>
                    <option value="UAT">UAT</option>
                  </select>
                  {errors.environment && <p className="text-red-500 text-xs mt-1">{errors.environment.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha y Hora</label>
                  <input
                    type="datetime-local"
                    {...register('incidentDateTime')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.incidentDateTime && <p className="text-red-500 text-xs mt-1">{errors.incidentDateTime.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Usuario que Reporta</label>
                  <input
                    type="text"
                    {...register('reportingUser')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nombre del usuario"
                  />
                  {errors.reportingUser && <p className="text-red-500 text-xs mt-1">{errors.reportingUser.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cliente / Proyecto</label>
                  <input
                    type="text"
                    {...register('clientProject')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nombre del cliente o proyecto"
                  />
                  {errors.clientProject && <p className="text-red-500 text-xs mt-1">{errors.clientProject.message}</p>}
                </div>
              </div>
            </div>

            {/* Descripción del Problema */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-blue-500" />
                Descripción del Problema
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descripción Funcional</label>
                  <textarea
                    {...register('functionalDescription')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe detalladamente el problema desde el punto de vista funcional..."
                  />
                  {errors.functionalDescription && <p className="text-red-500 text-xs mt-1">{errors.functionalDescription.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pasos para Reproducir</label>
                  <textarea
                    {...register('stepsToReproduce')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="1. Paso uno&#10;2. Paso dos&#10;3. Paso tres..."
                  />
                  {errors.stepsToReproduce && <p className="text-red-500 text-xs mt-1">{errors.stepsToReproduce.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Resultado Esperado</label>
                    <textarea
                      {...register('expectedResult')}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Describe lo que debería ocurrir..."
                    />
                    {errors.expectedResult && <p className="text-red-500 text-xs mt-1">{errors.expectedResult.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Resultado Actual</label>
                    <textarea
                      {...register('actualResult')}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Describe lo que realmente está ocurriendo..."
                    />
                    {errors.actualResult && <p className="text-red-500 text-xs mt-1">{errors.actualResult.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Impacto en el Negocio</label>
                  <textarea
                    {...register('businessImpact')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe el impacto que este problema tiene en el negocio..."
                  />
                  {errors.businessImpact && <p className="text-red-500 text-xs mt-1">{errors.businessImpact.message}</p>}
                </div>
              </div>
            </div>

            {/* Base de Datos y SQL */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Database className="w-5 h-5 mr-2 text-green-500" />
                Base de Datos y Consulta SQL
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    {...register('isDatabaseRelated')}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label className="text-sm font-medium text-gray-700">¿Está relacionado con base de datos?</label>
                </div>

                {isDatabaseRelated && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Motor de BD</label>
                        <select
                          {...register('databaseEngine')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="SQL Server">SQL Server</option>
                          <option value="PostgreSQL">PostgreSQL</option>
                          <option value="MySQL">MySQL</option>
                          <option value="Oracle">Oracle</option>
                          <option value="MongoDB">MongoDB</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Consulta SQL Principal</label>
                      <textarea
                        {...register('mainSqlQuery')}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm bg-gray-900 text-green-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="SELECT * FROM tabla WHERE condicion = ?"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Otras Consultas SQL Relacionadas</label>
                      <textarea
                        {...register('relatedSqlQueries')}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm bg-gray-900 text-green-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Consultas adicionales relacionadas con el incidente..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones Técnicas</label>
                      <textarea
                        {...register('technicalObservations')}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Observaciones técnicas sobre la base de datos..."
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Evidencias Adjuntas */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Upload className="w-5 h-5 mr-2 text-purple-500" />
                Evidencias Adjuntas
              </h3>
              
              <FileUploader
                files={attachedFiles}
                onFilesChange={setAttachedFiles}
                label="Archivos Adjuntos"
                accept="image/*,video/*,.sql,.log,.txt"
              />
            </div>

            {/* Información Adicional */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-indigo-500" />
                Información Adicional
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Workaround Disponible</label>
                  <textarea
                    {...register('workaround')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe si existe una solución temporal..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Comentarios Adicionales</label>
                  <textarea
                    {...register('additionalComments')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Cualquier información adicional relevante..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Riesgo de Implementación</label>
                    <select
                      {...register('implementationRisk')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Bajo">Bajo</option>
                      <option value="Medio">Medio</option>
                      <option value="Alto">Alto</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Botones de Acción */}
            <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center justify-center px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset Formulario
              </button>
              
              <button
                type="submit"
                disabled={isGeneratingPDF}
                className="flex items-center justify-center px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-2" />
                {isGeneratingPDF ? 'Generando PDF...' : 'Generar PDF'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
