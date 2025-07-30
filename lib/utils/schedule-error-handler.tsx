import React from "react";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";

interface ScheduleErrorOptions {
  onRoomClick?: (roomCode: string) => void;
}

export function handleScheduleError(error: any, options?: ScheduleErrorOptions) {
  const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
  
  // Check if it's a room conflict error
  const roomConflictMatch = errorMessage.match(/Schedule conflicts with existing schedule in room (\S+)/);
  
  if (roomConflictMatch) {
    const roomCode = roomConflictMatch[1];
    
    // Create a custom toast with clickable room link
    toast.error(
      <div className="flex flex-col gap-2">
        <p className="font-medium">Schedule Conflict</p>
        <p className="text-sm">
          Schedule conflicts with existing schedule in room{' '}
          <button
            className="text-blue-500 hover:text-blue-600 underline inline-flex items-center gap-1"
            onClick={() => {
              if (options?.onRoomClick) {
                options.onRoomClick(roomCode);
              } else {
                // Default behavior: open room details in new tab
                window.open(`/dashboard/rooms/${roomCode}`, '_blank');
              }
            }}
          >
            {roomCode}
            <ExternalLink className="h-3 w-3" />
          </button>
        </p>
      </div>,
      {
        duration: 8000, // Longer duration to give user time to click
      }
    );
  } else {
    // For other errors, show standard toast
    toast.error(errorMessage);
  }
}

// Helper function to extract room ID from room code
export async function getRoomIdByCode(roomCode: string): Promise<string | null> {
  try {
    const response = await fetch(`/api/rooms?search=${roomCode}`);
    const data = await response.json();
    
    if (data.data && data.data.length > 0) {
      // Find exact match
      const room = data.data.find((r: any) => r.roomNumber === roomCode);
      return room?.id || null;
    }
    
    return null;
  } catch (error) {
    console.error('Failed to fetch room ID:', error);
    return null;
  }
}