
"use client";

import React, { useState, useEffect } from "react";
import { 
  Brain, Activity, TrendingUp, Calendar, AlertCircle, 
  ArrowUpRight, Clock, Star, Zap, MessageSquare 
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';

const mockData = [
  { name: 'Mon', score: 82 },
  { name: 'Tue', score: 78 },
  { name: 'Wed', score: 85 },
  { name: 'Thu', score: 81 },
  { name: 'Fri', score: 88 },
  { name: 'Sat', score: 92 },
  { name: 'Sun', score: 90 },
];

interface DashboardOverviewProps {
  onStartModule: (view: any) => void;
}

export default function DashboardOverview({ onStartModule }: DashboardOverviewProps) {
  const [currentUser, setCurrentUser] = useState<any>({});
  const [lastAssessmentLabel, setLastAssessmentLabel] = useState<string>("");

  useEffect(() => {
    // Get user from local storage
    const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
    setCurrentUser(user);

    // Calculate time 15 minutes ago
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const formattedTime = fifteenMinutesAgo.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    setLastAssessmentLabel(`Today, ${formattedTime}`);
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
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
            <CardTitle className="text-3xl font-bold">88%</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-xs text-green-400">
              <TrendingUp className="w-3 h-3" />
              <span>+4% from last week</span>
            </div>
            <Progress value={88} className="h-1 mt-3" />
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardDescription>Memory Score</CardDescription>
            <CardTitle className="text-3xl font-bold">92</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-xs text-green-400">
              <Star className="w-3 h-3" />
              <span>High Performance</span>
            </div>
            <Progress value={92} className="h-1 mt-3 bg-green-950" indicatorClassName="bg-green-500" />
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardDescription>Focus Level</CardDescription>
            <CardTitle className="text-3xl font-bold">76</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-xs text-yellow-400">
              <Zap className="w-3 h-3" />
              <span>Slightly lower today</span>
            </div>
            <Progress value={76} className="h-1 mt-3 bg-yellow-950" indicatorClassName="bg-yellow-500" />
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader className="pb-2">
            <CardDescription>Assessments Done</CardDescription>
            <CardTitle className="text-3xl font-bold">24</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-xs text-primary">
              <Clock className="w-3 h-3" />
              <span>3 streak days</span>
            </div>
            <Progress value={60} className="h-1 mt-3" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="md:col-span-4 bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle>Cognitive Trend</CardTitle>
            <CardDescription>Your performance over the last 7 days.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockData}>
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
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Suggested modules based on your profile.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div 
              className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group"
              onClick={() => onStartModule("chat")}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-sm">Chat with Mindy</p>
                  <p className="text-xs text-muted-foreground">Supportive conversation</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-white" />
            </div>

            <div 
              className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group"
              onClick={() => onStartModule("focus")}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-sm">Focus Pulse</p>
                  <p className="text-xs text-muted-foreground">Attention training</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-white" />
            </div>

            <div 
              className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group"
              onClick={() => onStartModule("drawing")}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-sm">Clock Drawing</p>
                  <p className="text-xs text-muted-foreground">Visuospatial check</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-white" />
            </div>
            
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex gap-3 mt-4">
              <AlertCircle className="w-5 h-5 text-primary shrink-0" />
              <p className="text-xs text-primary/80 leading-relaxed">
                Consistency is key! Completing one module a day helps build a more accurate cognitive trend.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
