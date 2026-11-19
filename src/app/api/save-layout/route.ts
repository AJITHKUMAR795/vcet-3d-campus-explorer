import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const updatedBuildings = await request.json();

    if (!Array.isArray(updatedBuildings)) {
      return NextResponse.json(
        { error: 'Invalid payload: expected an array of buildings' },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), 'src', 'data', 'buildings.json');
    fs.writeFileSync(filePath, JSON.stringify(updatedBuildings, null, 2), 'utf-8');

    return NextResponse.json({
      success: true,
      message: 'Campus building layout saved successfully to src/data/buildings.json',
      count: updatedBuildings.length,
    });
  } catch (error: any) {
    console.error('Error saving layout:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to save layout' },
      { status: 500 }
    );
  }
}
