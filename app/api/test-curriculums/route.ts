import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const instituteId = url.searchParams.get('instituteId');
    
    // Direct database query simulation
    const mockData = [
      {
        id: "0a8f61ee-a033-45c0-8ffb-44232ee4d716",
        name: "BSIT - One",
        programName: "BSIT - One",
        programShortName: "BSIT-1",
        instituteId: "9b53f69b-55eb-418a-8c89-c86b59332de8",
        instituteShortName: "BSIT",
        instituteName: "College of Information Technologi",
        effectivity: "2025-2026",
        program: {
          id: "7663e0d7-e207-48fe-8a7b-5522afb7e10c",
          name: "BSIT - One",
          shortName: "BSIT-1",
          institute: {
            id: "9b53f69b-55eb-418a-8c89-c86b59332de8",
            name: "College of Information Technologi",
            shortName: "BSIT"
          }
        }
      },
      {
        id: "d76086b1-47a4-47c9-9aa4-8fe370e90fc5",
        name: "BSIT - One",
        programName: "BSIT - One",
        programShortName: "BSIT-1",
        instituteId: "9b53f69b-55eb-418a-8c89-c86b59332de8",
        instituteShortName: "BSIT",
        instituteName: "College of Information Technologi",
        effectivity: "2024-2025",
        program: {
          id: "7663e0d7-e207-48fe-8a7b-5522afb7e10c",
          name: "BSIT - One",
          shortName: "BSIT-1",
          institute: {
            id: "9b53f69b-55eb-418a-8c89-c86b59332de8",
            name: "College of Information Technologi",
            shortName: "BSIT"
          }
        }
      }
    ];
    
    // Filter by institute if provided
    let filteredData = mockData;
    if (instituteId) {
      filteredData = mockData.filter(item => item.instituteId === instituteId);
    }
    
    return NextResponse.json({ 
      data: filteredData,
      message: `Test endpoint: returning ${filteredData.length} curriculums for institute ${instituteId || 'all'}`
    });
  } catch (error) {
    return NextResponse.json({ 
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}