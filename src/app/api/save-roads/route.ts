import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const updatedRoads = await request.json();

    if (!Array.isArray(updatedRoads)) {
      return NextResponse.json(
        { error: 'Invalid payload: expected an array of roads' },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), 'src', 'data', 'roads.json');
    fs.writeFileSync(filePath, JSON.stringify(updatedRoads, null, 2), 'utf-8');

    return NextResponse.json({
      success: true,
      message: 'Road network allocations saved successfully to src/data/roads.json',
      count: updatedRoads.length,
    });
  } catch (error: any) {
    console.error('Error saving roads:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to save roads' },
      { status: 500 }
    );
  }
}
