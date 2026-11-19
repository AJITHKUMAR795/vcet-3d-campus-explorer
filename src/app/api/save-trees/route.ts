import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const updatedTrees = await request.json();

    if (!Array.isArray(updatedTrees)) {
      return NextResponse.json(
        { error: 'Invalid payload: expected an array of trees' },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), 'src', 'data', 'trees.json');
    fs.writeFileSync(filePath, JSON.stringify(updatedTrees, null, 2), 'utf-8');

    return NextResponse.json({
      success: true,
      message: 'Campus trees saved successfully to src/data/trees.json',
      count: updatedTrees.length,
    });
  } catch (error: any) {
    console.error('Error saving trees:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to save trees' },
      { status: 500 }
    );
  }
}
