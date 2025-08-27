"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, User, DoorOpen, Layers } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import api from "@/lib/api";

import {
  Command,
  CommandEmpty,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface Faculty {
  id: string;
  name: string;
  email: string;
  designation?: string;
  type?: string;
  status: string;
}

interface Section {
  id: string;
  code: string;
  name: string;
  yearLevel?: number;
  semester?: string;
  status: string;
}

interface Room {
  id: string;
  code: string;
  name: string;
  roomNumber: string;
  location?: string;
  building?: string;
  capacity?: number;
  status: string;
  isLecture?: boolean;
  isLaboratory?: boolean;
}

interface SearchCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  searchType?: "faculty" | "sections" | "rooms";
}

export function SearchCommand({ open, onOpenChange, searchType: initialSearchType = "faculty" }: SearchCommandProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchType, setSearchType] = React.useState<"faculty" | "sections" | "rooms">(initialSearchType);
  const debouncedQuery = useDebounce(searchQuery, 300);
  
  // Reset search type when prop changes
  React.useEffect(() => {
    setSearchType(initialSearchType);
  }, [initialSearchType]);

  const { data: searchResponse, isLoading } = useQuery({
    queryKey: [searchType, "search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery || debouncedQuery.trim().length < 2) {
        return null;
      }
      
      let endpoint = "";
      switch (searchType) {
        case "faculty":
          endpoint = `/faculty/search?query=${encodeURIComponent(debouncedQuery)}`;
          break;
        case "sections":
          endpoint = `/sections?search=${encodeURIComponent(debouncedQuery)}&size=20`;
          break;
        case "rooms":
          endpoint = `/rooms?search=${encodeURIComponent(debouncedQuery)}&size=20`;
          break;
      }
      
      console.log(`[SearchCommand] Fetching ${searchType} from:`, endpoint);
      const response = await api.get(endpoint);
      console.log(`[SearchCommand] ${searchType} API response:`, response.data);
      return response.data;
    },
    enabled: debouncedQuery.trim().length >= 2,
    staleTime: 30000, // Cache for 30 seconds
  });

  // Extract results from response
  const results = React.useMemo(() => {
    if (!searchResponse) return [];
    
    console.log(`[SearchCommand] ${searchType} raw response:`, searchResponse);
    
    // Handle different response formats based on search type
    if (searchType === "faculty") {
      // Faculty search returns { success, data: Faculty[] }
      if (searchResponse.success && Array.isArray(searchResponse.data)) {
        console.log(`[SearchCommand] Faculty results:`, searchResponse.data);
        return searchResponse.data;
      }
    } else {
      // Sections and rooms return paginated response
      // Check multiple possible response structures
      let extractedResults = [];
      
      // Try: { success, data: { content: Item[] } }
      if (searchResponse.success && searchResponse.data?.content) {
        extractedResults = searchResponse.data.content;
      }
      // Try: { success, data: [...] } for direct array in data
      else if (searchResponse.success && Array.isArray(searchResponse.data)) {
        extractedResults = searchResponse.data;
      }
      // Try: { data: { content: Item[] } }
      else if (searchResponse.data?.content) {
        extractedResults = searchResponse.data.content;
      }
      // Try: { content: Item[] } (direct paginated response)
      else if (searchResponse.content && Array.isArray(searchResponse.content)) {
        extractedResults = searchResponse.content;
      }
      // Try: direct success with nested data structure
      else if (searchResponse.success && searchResponse.data) {
        // Check if data itself has the paginated structure
        if (searchResponse.data.data?.content) {
          extractedResults = searchResponse.data.data.content;
        } else if (searchResponse.data.data && Array.isArray(searchResponse.data.data)) {
          extractedResults = searchResponse.data.data;
        }
      }
      
      console.log(`[SearchCommand] ${searchType} extracted results:`, extractedResults);
      return Array.isArray(extractedResults) ? extractedResults : [];
    }
    
    // Handle direct array
    if (Array.isArray(searchResponse)) {
      console.log(`[SearchCommand] Direct array results:`, searchResponse);
      return searchResponse;
    }
    
    console.log(`[SearchCommand] No results extracted for ${searchType}`);
    return [];
  }, [searchResponse, searchType]);

  const handleSelect = (item: any) => {
    onOpenChange(false);
    setSearchQuery("");
    
    // Navigate based on search type
    switch (searchType) {
      case "faculty":
        router.push(`/dashboard/faculty/${item.id}/schedule`);
        break;
      case "sections":
        router.push(`/dashboard/sections/${item.id}`);
        break;
      case "rooms":
        router.push(`/dashboard/rooms/${item.id}`);
        break;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part.charAt(0).toUpperCase())
      .slice(0, 2)
      .join("");
  };

  const formatDesignation = (designation?: string) => {
    if (!designation) return "";
    return designation.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  // Get placeholder and loading text based on search type
  const getPlaceholder = () => {
    switch (searchType) {
      case "faculty":
        return "Search faculty by name or email...";
      case "sections":
        return "Search sections by code or name...";
      case "rooms":
        return "Search rooms by code or name...";
      default:
        return "Search...";
    }
  };

  const getLoadingText = () => {
    switch (searchType) {
      case "faculty":
        return "Searching faculty...";
      case "sections":
        return "Searching sections...";
      case "rooms":
        return "Searching rooms...";
      default:
        return "Searching...";
    }
  };

  const getGroupHeading = () => {
    switch (searchType) {
      case "faculty":
        return `Faculty Members (${results.length})`;
      case "sections":
        return `Sections (${results.length})`;
      case "rooms":
        return `Rooms (${results.length})`;
      default:
        return `Results (${results.length})`;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 w-full max-w-2xl sm:max-w-4xl h-[400px] sm:h-[500px]">
        <VisuallyHidden>
          <DialogTitle>Search {searchType === "faculty" ? "Faculty" : searchType === "sections" ? "Sections" : "Rooms"}</DialogTitle>
        </VisuallyHidden>
        <Command className="h-full [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <div className="flex h-full">
            {/* Left side - Search type selector */}
            <div className="w-32 sm:w-40 border-r bg-muted/10 p-2 h-full overflow-y-auto">
              <div className="space-y-1">
                <button
                  onClick={() => {
                    setSearchType("faculty");
                    setSearchQuery("");
                  }}
                  className={`w-full flex items-center space-x-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground ${
                    searchType === "faculty" ? "bg-accent text-accent-foreground" : ""
                  }`}
                >
                  <User className="h-4 w-4" />
                  <span>Faculty</span>
                </button>
                <button
                  onClick={() => {
                    setSearchType("sections");
                    setSearchQuery("");
                  }}
                  className={`w-full flex items-center space-x-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground ${
                    searchType === "sections" ? "bg-accent text-accent-foreground" : ""
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  <span>Sections</span>
                </button>
                <button
                  onClick={() => {
                    setSearchType("rooms");
                    setSearchQuery("");
                  }}
                  className={`w-full flex items-center space-x-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground ${
                    searchType === "rooms" ? "bg-accent text-accent-foreground" : ""
                  }`}
                >
                  <DoorOpen className="h-4 w-4" />
                  <span>Rooms</span>
                </button>
              </div>
            </div>
            
            {/* Right side - Search input and results */}
            <div className="flex-1 flex flex-col h-full">
              <div className="flex items-center border-b px-3">
                <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                <input
                  className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder={getPlaceholder()}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <CommandList className="flex-1 overflow-y-auto max-h-[calc(100%-44px)]">
        {/* Loading state */}
        {isLoading && (
          <div className="flex items-center space-x-2 px-4 py-3">
            <Search className="h-4 w-4 animate-pulse" />
            <span className="text-sm text-muted-foreground">{getLoadingText()}</span>
          </div>
        )}
        
        {/* Results when found */}
        {!isLoading && results && results.length > 0 && (
          <div className="p-4">
            <p className="text-sm font-medium text-muted-foreground mb-3">{getGroupHeading()}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {results.map((item: any) => {
                // Render different content based on search type
                if (searchType === "faculty") {
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      className="border rounded-lg p-3 cursor-pointer hover:bg-accent transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="text-xs">
                            {getInitials(item.name)}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="text-base font-semibold truncate">{item.name}</h3>
                            {item.status === "ACTIVE" && (
                              <Badge variant="outline" className="text-xs">
                                Active
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {item.email}
                          </p>
                          {item.designation && (
                            <p className="text-sm text-muted-foreground">
                              {formatDesignation(item.designation)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                } else if (searchType === "sections") {
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      className="border rounded-lg p-3 cursor-pointer hover:bg-accent transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                          <Layers className="h-5 w-5" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="text-base font-semibold truncate">{item.name || item.code}</h3>
                            {item.status === "ACTIVE" && (
                              <Badge variant="outline" className="text-xs">
                                Active
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Section Code: {item.code}
                          </p>
                          {item.yearLevel && (
                            <p className="text-sm text-muted-foreground">
                              Year {item.yearLevel}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                } else if (searchType === "rooms") {
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      className="border rounded-lg p-3 cursor-pointer hover:bg-accent transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                          <DoorOpen className="h-5 w-5" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="text-base font-semibold">
                              {item.name || `Room ${item.roomNumber || item.code || 'N/A'}`}
                            </h3>
                            {item.isLaboratory && (
                              <Badge variant="secondary" className="text-xs">
                                Lab
                              </Badge>
                            )}
                            {item.isLecture && (
                              <Badge variant="secondary" className="text-xs">
                                Lecture
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Room {item.roomNumber || item.code}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            {item.location && (
                              <p className="text-sm text-muted-foreground">{item.location}</p>
                            )}
                            {item.capacity && (
                              <>
                                {item.location && <span className="text-sm text-muted-foreground">•</span>}
                                <p className="text-sm text-muted-foreground">Cap: {item.capacity}</p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }
              })}
            </div>
          </div>
        )}
        
        {/* No results found */}
        {!isLoading && debouncedQuery.trim().length >= 2 && (!results || results.length === 0) && (
          <CommandEmpty>
            <div className="flex flex-col items-center space-y-2 py-6">
              {searchType === "faculty" && <User className="h-8 w-8 text-muted-foreground" />}
              {searchType === "sections" && <Layers className="h-8 w-8 text-muted-foreground" />}
              {searchType === "rooms" && <DoorOpen className="h-8 w-8 text-muted-foreground" />}
              <p className="text-sm font-medium">No results found</p>
              <p className="text-xs text-muted-foreground">
                No {searchType} found for "{debouncedQuery}"
              </p>
              <p className="text-xs text-muted-foreground">
                {searchType === "faculty" && "Try searching by name or email address."}
                {searchType === "sections" && "Try searching by section code or name."}
                {searchType === "rooms" && "Try searching by room code or name."}
              </p>
            </div>
          </CommandEmpty>
        )}

        {/* Initial state - no query */}
        {!isLoading && debouncedQuery.trim().length === 0 && (
          <div className="flex flex-col items-center space-y-2 py-8">
            <Search className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">Search for {searchType}</p>
            <p className="text-xs text-muted-foreground text-center px-4">
              {searchType === "faculty" && "Type at least 2 characters to start searching by name or email."}
              {searchType === "sections" && "Type at least 2 characters to start searching by section code or name."}
              {searchType === "rooms" && "Type at least 2 characters to start searching by room code or name."}
            </p>
          </div>
        )}
        
        {/* Need more characters */}
        {!isLoading && debouncedQuery.trim().length === 1 && (
          <div className="flex flex-col items-center space-y-2 py-8">
            <Search className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Keep typing...</p>
            <p className="text-xs text-muted-foreground text-center px-4">
              Type at least 2 characters to search.
            </p>
          </div>
        )}
              </CommandList>
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}