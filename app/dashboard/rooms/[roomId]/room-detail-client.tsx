"use client";

import { useRoom } from "../hooks/use-rooms";
import { RoomScheduleSection } from "./components/room-schedule-section";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Building, MapPin, Users, Monitor, FlaskConical, FileQuestion, Home, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";

interface RoomDetailClientProps {
  roomId: string;
}

export default function RoomDetailClient({ roomId }: RoomDetailClientProps) {
  const { data: room, isLoading: roomLoading, error: roomError } = useRoom(roomId);

  // Show loading state
  if (roomLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  // Show error state
  if (roomError) {
    // Check if it's a 404 error
    const is404 = roomError.message?.includes('404') || roomError.response?.status === 404;
    
    if (is404) {
      return (
        <div className="container max-w-2xl py-10">
          <Card className="p-8">
            <div className="flex flex-col items-center space-y-6 text-center">
              <div className="relative">
                <FileQuestion className="h-20 w-20 text-muted-foreground/50" />
                <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center">
                  <span className="text-lg font-bold text-destructive">!</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter">Room Not Found</h1>
                <p className="text-muted-foreground max-w-[400px] mx-auto">
                  The room you're looking for doesn't exist or may have been removed from the system.
                </p>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" asChild>
                  <Link href="/dashboard/rooms">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Rooms
                  </Link>
                </Button>
                
                <Button asChild>
                  <Link href="/dashboard">
                    <Home className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      );
    }

    // Other errors
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load room information. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!room) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Room Information Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Basic Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Room Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-2xl font-semibold">{room.roomNumber}</h3>
              {room.location && (
                <p className="text-muted-foreground flex items-center gap-2 mt-1">
                  <MapPin className="h-4 w-4" />
                  {room.location}
                </p>
              )}
            </div>
            
            <div className="flex gap-2 flex-wrap">
              {room.isLecture && (
                <Badge variant="default">
                  <Monitor className="h-3 w-3 mr-1" />
                  Lecture Room
                </Badge>
              )}
              {room.isLaboratory && (
                <Badge variant="secondary">
                  <FlaskConical className="h-3 w-3 mr-1" />
                  Laboratory
                </Badge>
              )}
              <Badge variant={room.status === 'ACTIVE' ? 'success' : 'destructive'}>
                {room.status || 'ACTIVE'}
              </Badge>
            </div>

            {room.capacity && (
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Capacity: {room.capacity} students</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Facilities & Equipment Card */}
        <Card>
          <CardHeader>
            <CardTitle>Facilities & Equipment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {room.equipment ? (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Available Equipment</p>
                <p className="text-sm">{room.equipment}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No equipment information available</p>
            )}

            {(room.institutePrimary || room.instituteSecondary) && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Associated Institutes</p>
                <div className="space-y-1">
                  {room.institutePrimary && (
                    <div className="text-sm">
                      <span className="font-medium">Primary:</span> {room.institutePrimary.name}
                    </div>
                  )}
                  {room.instituteSecondary && (
                    <div className="text-sm">
                      <span className="font-medium">Secondary:</span> {room.instituteSecondary.name}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Schedule Section */}
      <RoomScheduleSection
        roomId={roomId}
        roomName={room.roomNumber}
        roomCapacity={room.capacity}
      />
    </div>
  );
}