
"use client";

import React, { useState, useEffect } from "react";
import { 
  Brain, Activity, TrendingUp, Calendar, AlertCircle, 
  ArrowUpRight, Clock, Star, Zap, MessageSquare, History,
  LayoutDashboard
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { Badge } from "@/components/ui/badge";

interface AssessmentEntry {
  id: number;
  type: string;
  timestamp: string;
  result: any;
}

interface DashboardOverviewProps {
  onStartModule: (view: any) => void;
}

export default function DashboardOverview({ onStartModule }: DashboardOverviewProps) {
  const [currentUser, setCurrentUser] = useState<any>({});
  const [lastAssessmentLabel, setLastAssessmentLabel] = useState<string>("");
  const [assessments, setAssessments] = useState<AssessmentEntry[]>([]);
  const [stats, setStats] = useState({
    clarity: 88,
    memory: 92,
    focus: 76,
    total: 24
  });

  useEffect(() => {
    // Get user from local storage
    const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
    setCurrentUser(user);

    // Load real history from localStorage
    if (user.email) {
      const history = JSON.parse(localStorage.getItem(`assessments_${user.email}`) || "[]");
      setAssessments(history);

      if (history.length > 0) {
        // Calculate dynamic stats based on history
        const scores = history.map((a: any) => a.result?.riskScore !== undefined ? 100 - a.result.riskScore : 80);
        const avgClarity = Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length);
        
        setStats({
          clarity: history.length > 0 ? avgClarity : 88,
          memory: Math.min(100, avgClarity + 4),
          focus: Math.max(0, avgClarity - 12),
          total: history.length
        });
      }
    }

    // Calculate time 15 minutes ago
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const formattedTime = fifteenMinutesAgo.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    setLastAssessmentLabel(`Today, ${formattedTime}`);
  }, []);

  const chartData = assessments.length > 0 
    ? assessments.slice(0, 7).reverse().map((a, i) => ({
        name: new Date(a.timestamp).toLocaleDateString([], { weekday: 'short' }),
        score: a.result?.performance?.percentage || (100 - (a.result?.riskScore || 20))
      }))
    : [
        { name: 'Mon', score: 82 },
        { name: 'Tue', score: 78 },
        { name: 'Wed', score: 85 },
        { name: 'Thu', score: 81 },
        { name: 'Fri', score: 88 },
        { name: 'Sat', score: 92 },
        { name: 'Sun', score: 90 },
      ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {currentUser.name || "User"}!</h1>
          <p className="text-muted-foreground">Here is your cognitive health snapshot for this week.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
          <Calendar className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Last Assessment: {lastAssessmentLabel || "Calculating..."}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white/5 border-white/10 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Activity className="w-12 h-12" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription>Overall Clarity</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.clarity}%</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-xs text-green-400">
              <TrendingUp className="w-3 h-3" />
              <span>+4% from last week</span>
            </div>
            <Progress value={stats.clarity} className="h-1 mt-3" />
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardDescription>Memory Score</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.memory}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-xs text-green-400">
              <Star className="w-3 h-3" />
              <span>High Performance</span>
            </div>
            <Progress value={stats.memory} className="h-1 mt-3 bg-green-950" indicatorClassName="bg-green-500" />
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardDescription>Focus Level</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.focus}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-xs text-yellow-400">
              <Zap className="w-3 h-3" />
              <span>Slightly lower today</span>
            </div>
            <Progress value={stats.focus} className="h-1 mt-3 bg-yellow-950" indicatorClassName="bg-yellow-500" />
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardDescription>Assessments Done</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.total}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-xs text-primary">
              <Clock className="w-3 h-3" />
              <span>Active Streak</span>
            </div>
            <Progress value={Math.min(100, stats.total * 5)} className="h-1 mt-3" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="md:col-span-4 bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle>Cognitive Trend</CardTitle>
            <CardDescription>Your performance over your most recent assessments.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                <XAxis 
                  dataKey="name" 
                  stroke="#ffffff50" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#ffffff50" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  domain={[0, 100]}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e1b4b', border: '1px solid #ffffff20', borderRadius: '8px' }}
                  itemStyle={{ color: '#8b5cf6' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorScore)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="md:col-span-3 bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle>Assessment History</CardTitle>
            <CardDescription>Your recent cognitive modules.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {assessments.length === 0 ? (
              <div className="text-center py-8">
                <History className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-20" />
                <p className="text-sm text-muted-foreground">No assessments recorded yet.</p>
                <Button variant="link" onClick={() => onStartModule("chat")} className="mt-2">Start your first one</Button>
              </div>
            ) : (
              assessments.slice(0, 10).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <LayoutDashboard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-medium text-xs">{entry.type}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(entry.timestamp).toLocaleDateString()} at {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px] bg-primary/20 text-primary border-primary/20">
                    {entry.result?.performance?.percentage || (100 - (entry.result?.riskScore || 20))}%
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="bg-white/5 border-white/10 hover:border-primary/50 transition-colors cursor-pointer group" onClick={() => onStartModule("chat")}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm">Quick Chat</p>
                <p className="text-xs text-muted-foreground">5 min check-in</p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-white" />
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 hover:border-blue-500/50 transition-colors cursor-pointer group" onClick={() => onStartModule("focus")}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm">Focus Pulse</p>
                <p className="text-xs text-muted-foreground">Speed & Accuracy</p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-white" />
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 hover:border-pink-500/50 transition-colors cursor-pointer group" onClick={() => onStartModule("drawing")}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
                <Brain className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm">Visuospatial</p>
                <p className="text-xs text-muted-foreground">Clock Drawing</p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-white" />
            </CardContent>
          </Card>
      </div>
    </div>
  );
}

