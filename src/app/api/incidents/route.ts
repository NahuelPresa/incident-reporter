import { NextRequest, NextResponse } from 'next/server';
import { incidentSchema } from '@/lib/schema';

// Mock database - en producción esto sería una base de datos real
const incidents: any[] = [];

export async function GET(request: NextRequest) {
  // Mock endpoint para obtener incidentes
  return NextResponse.json({
    success: true,
    data: incidents,
    message: 'Incidentes obtenidos exitosamente'
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validar los datos con Zod
    const validatedData = incidentSchema.parse(body);
    
    // Mock: guardar el incidente (en producción esto se guardaría en una base de datos)
    const newIncident = {
      ...validatedData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    incidents.push(newIncident);
    
    return NextResponse.json({
      success: true,
      data: newIncident,
      message: 'Incidente creado exitosamente'
    });
    
  } catch (error) {
    console.error('Error creando incidente:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Error al crear el incidente',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;
    
    // Validar los datos
    const validatedData = incidentSchema.parse(updateData);
    
    // Mock: actualizar el incidente
    const index = incidents.findIndex(inc => inc.id === id);
    if (index === -1) {
      return NextResponse.json({
        success: false,
        error: 'Incidente no encontrado'
      }, { status: 404 });
    }
    
    incidents[index] = {
      ...incidents[index],
      ...validatedData,
      updatedAt: new Date().toISOString(),
    };
    
    return NextResponse.json({
      success: true,
      data: incidents[index],
      message: 'Incidente actualizado exitosamente'
    });
    
  } catch (error) {
    console.error('Error actualizando incidente:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Error al actualizar el incidente',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 400 });
  }
}
