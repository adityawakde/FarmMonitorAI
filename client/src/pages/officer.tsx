import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import type { QueryWithRelations } from "@shared/schema";

interface Stats {
  totalQueries: number;
  pendingQueries: number;
  resolvedToday: number;
  avgResponseTime: string;
}

interface Analytics {
  commonIssues: { category: string; count: number; percentage: number }[];
  districtStats: { district: string; queryCount: number }[];
}

export default function Officer() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [responses, setResponses] = useState<{ [key: string]: string }>({});

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  // Fetch stats
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/officer/stats"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Fetch pending queries
  const { data: pendingQueries, isLoading: queriesLoading } = useQuery<QueryWithRelations[]>({
    queryKey: ["/api/queries/pending"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Fetch analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery<Analytics>({
    queryKey: ["/api/officer/analytics"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Respond to query mutation
  const respondMutation = useMutation({
    mutationFn: async ({ queryId, response }: { queryId: string; response: string }) => {
      await apiRequest("POST", `/api/queries/${queryId}/respond`, { response });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Response sent successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/queries/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/officer/stats"] });
      setResponses({});
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send response",
        variant: "destructive",
      });
    },
  });

  // Assign query mutation
  const assignMutation = useMutation({
    mutationFn: async (queryId: string) => {
      await apiRequest("POST", `/api/queries/${queryId}/assign`, {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Query assigned to you",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/queries/pending"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to assign query",
        variant: "destructive",
      });
    },
  });

  const handleRespond = (queryId: string) => {
    const response = responses[queryId];
    if (!response?.trim()) {
      toast({
        title: "Error",
        description: "Please enter a response",
        variant: "destructive",
      });
      return;
    }
    
    respondMutation.mutate({ queryId, response });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-destructive text-destructive-foreground";
      case "high": return "bg-accent text-accent-foreground";
      case "normal": return "bg-primary text-primary-foreground";
      default: return "bg-secondary text-secondary-foreground";
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/30">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="text-center mb-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-user-tie text-2xl text-primary"></i>
              </div>
              <h2 className="text-2xl font-bold text-foreground">Officer Login</h2>
              <p className="text-muted-foreground">Access the Digital Krishi Officer Dashboard</p>
            </div>
            
            <Button 
              onClick={() => window.location.href = "/api/login"}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="login-button"
            >
              <i className="fas fa-sign-in-alt mr-2"></i>
              Login with Replit Auth
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center cursor-pointer">
                  <i className="fas fa-seedling text-primary-foreground text-lg"></i>
                </div>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-foreground">Officer Dashboard</h1>
                <p className="text-sm text-muted-foreground">Manage farmer queries and provide assistance</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium">Welcome, {user?.firstName || "Officer"}</p>
                <p className="text-xs text-muted-foreground">{user?.district || "All Districts"}</p>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = "/api/logout"}
                data-testid="logout-button"
              >
                <i className="fas fa-sign-out-alt mr-2"></i>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-secondary to-accent rounded-xl p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Agricultural Officer Dashboard</h2>
              <p className="text-lg opacity-90">Manage farmer queries and provide expert guidance</p>
              <div className="flex items-center mt-2 text-sm opacity-80">
                <i className="fas fa-map-marker-alt mr-2"></i>
                <span>{user?.district || "All Districts"}</span>
                {user?.specialization && (
                  <>
                    <i className="fas fa-circle mx-3 text-xs"></i>
                    <span>{user.specialization}</span>
                  </>
                )}
              </div>
            </div>
            <div className="hidden md:block">
              <img 
                src="https://images.unsplash.com/photo-1605000797499-95a51c5269ae?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=200&h=120" 
                alt="Agricultural officer" 
                className="rounded-lg shadow-lg w-48 h-28 object-cover"
              />
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Queries</p>
                  <p className="text-2xl font-bold text-accent" data-testid="stat-active-queries">
                    {statsLoading ? "..." : stats?.pendingQueries || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-clock text-accent text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Resolved Today</p>
                  <p className="text-2xl font-bold text-primary" data-testid="stat-resolved-today">
                    {statsLoading ? "..." : stats?.resolvedToday || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-check-circle text-primary text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Queries</p>
                  <p className="text-2xl font-bold text-secondary" data-testid="stat-total-queries">
                    {statsLoading ? "..." : stats?.totalQueries || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-users text-secondary text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Response Time</p>
                  <p className="text-2xl font-bold text-chart-3" data-testid="stat-response-time">
                    {statsLoading ? "..." : stats?.avgResponseTime || "N/A"}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-stopwatch text-chart-3 text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList>
            <TabsTrigger value="pending" data-testid="tab-pending">
              Pending Queries ({pendingQueries?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Farmer Queries</h3>
                  <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select District" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Districts</SelectItem>
                      <SelectItem value="wayanad">Wayanad</SelectItem>
                      <SelectItem value="palakkad">Palakkad</SelectItem>
                      <SelectItem value="thrissur">Thrissur</SelectItem>
                      <SelectItem value="kottayam">Kottayam</SelectItem>
                      <SelectItem value="alappuzha">Alappuzha</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  {queriesLoading ? (
                    <div className="p-6 text-center">
                      <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                      <p className="text-muted-foreground">Loading queries...</p>
                    </div>
                  ) : pendingQueries?.length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground">
                      <i className="fas fa-inbox text-4xl mb-4"></i>
                      <p>No pending queries at the moment</p>
                    </div>
                  ) : (
                    <div className="space-y-0">
                      {pendingQueries?.map((query) => (
                        <div key={query.id} className="p-4 border-b border-border hover:bg-muted/50 transition-colors" data-testid={`query-${query.id}`}>
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                                <i className="fas fa-user text-primary-foreground text-sm"></i>
                              </div>
                              <div>
                                <h4 className="font-medium">Farmer ID: {query.farmerId}</h4>
                                <p className="text-xs text-muted-foreground">
                                  {query.farmer?.district || "Unknown"} • {query.category || "General"} • {new Date(query.createdAt).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <Badge className={getPriorityColor(query.priority)}>
                              {query.priority}
                            </Badge>
                          </div>

                          <div className="space-y-2 mb-4">
                            {query.originalLanguage === "ml" && (
                              <div className="bg-muted/50 rounded-lg p-3">
                                <p className="text-sm font-medium mb-1">Original (Malayalam):</p>
                                <p className="text-sm">{query.originalText}</p>
                              </div>
                            )}
                            
                            <div className="bg-secondary/10 rounded-lg p-3">
                              <p className="text-sm font-medium mb-1">
                                {query.originalLanguage === "ml" ? "Translation (English):" : "Query (English):"}
                              </p>
                              <p className="text-sm">{query.translatedText || query.originalText}</p>
                            </div>

                            {query.aiResponse && (
                              <div className="bg-primary/10 rounded-lg p-3">
                                <p className="text-sm font-medium mb-1">AI Response:</p>
                                <p className="text-sm">{query.aiResponse}</p>
                              </div>
                            )}

                            {query.images && query.images.length > 0 && (
                              <div className="bg-accent/10 rounded-lg p-3">
                                <p className="text-sm font-medium mb-1">Attached Images ({query.images.length}):</p>
                                <div className="flex space-x-2">
                                  {query.images.map((image) => (
                                    <div key={image.id} className="text-xs text-muted-foreground">
                                      <i className="fas fa-image mr-1"></i>
                                      Image {image.id.slice(-4)}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="mb-4">
                            <label className="block text-sm font-medium text-foreground mb-2">Your Response</label>
                            <Textarea
                              value={responses[query.id] || ""}
                              onChange={(e) => setResponses(prev => ({ ...prev, [query.id]: e.target.value }))}
                              placeholder="Type your response in English (will be auto-translated if needed)"
                              rows={3}
                              data-testid={`response-input-${query.id}`}
                            />
                          </div>

                          <div className="flex justify-between items-center">
                            <div className="flex space-x-2">
                              <Button
                                onClick={() => handleRespond(query.id)}
                                disabled={respondMutation.isPending}
                                className="bg-primary hover:bg-primary/90"
                                data-testid={`respond-button-${query.id}`}
                              >
                                <i className="fas fa-reply mr-2"></i>
                                {respondMutation.isPending ? "Sending..." : "Send Response"}
                              </Button>
                              
                              {!query.assignedOfficerId && (
                                <Button
                                  variant="outline"
                                  onClick={() => assignMutation.mutate(query.id)}
                                  disabled={assignMutation.isPending}
                                  data-testid={`assign-button-${query.id}`}
                                >
                                  <i className="fas fa-user-check mr-2"></i>
                                  Assign to Me
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <h3 className="text-lg font-semibold">Common Issues This Week</h3>
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                      <p className="text-muted-foreground">Loading analytics...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {analytics?.commonIssues?.map((issue, index) => (
                        <div key={issue.category} className="flex justify-between items-center" data-testid={`issue-${index}`}>
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-primary rounded-full"></div>
                            <span className="text-sm">{issue.category}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-32 bg-border rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full" 
                                style={{ width: `${issue.percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{issue.percentage}%</span>
                          </div>
                        </div>
                      )) || (
                        <p className="text-muted-foreground text-center py-4">No data available</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="text-lg font-semibold">District-wise Queries</h3>
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                      <p className="text-muted-foreground">Loading analytics...</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {analytics?.districtStats?.map((district, index) => (
                        <div key={district.district} className="flex justify-between items-center p-3 bg-muted rounded-lg" data-testid={`district-${index}`}>
                          <span className="font-medium">{district.district}</span>
                          <Badge variant="secondary">{district.queryCount} queries</Badge>
                        </div>
                      )) || (
                        <p className="text-muted-foreground text-center py-4">No data available</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
