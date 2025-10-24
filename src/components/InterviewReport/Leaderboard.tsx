import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  avatar: string;
  isCurrentUser?: boolean;
  completionTime: string;
  department: string;
  position: string;
}

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentUserRank: number;
}

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Trophy className="w-5 h-5 text-amber-500" />;
    case 2:
      return <Medal className="w-5 h-5 text-slate-400" />;
    case 3:
      return <Award className="w-5 h-5 text-orange-500" />;
    default:
      return <div className="w-5 h-5 flex items-center justify-center text-muted-foreground font-bold text-sm">
        {rank}
      </div>;
  }
};

const getRankBadgeVariant = (rank: number) => {
  if (rank <= 3) return "default";
  if (rank <= 10) return "secondary";
  return "outline";
};

const getRankBackground = (rank: number, isCurrentUser: boolean) => {
  if (isCurrentUser) {
    return "bg-primary/10 border-2 border-primary ring-2 ring-primary/20";
  }
  
  switch (rank) {
    case 1: return "bg-gradient-to-r from-amber-50 to-amber-100 border-amber-200";
    case 2: return "bg-gradient-to-r from-slate-50 to-slate-100 border-slate-200";
    case 3: return "bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200";
    default: return "bg-card border-border hover:bg-muted/30";
  }
};

export const Leaderboard = ({ entries, currentUserRank }: LeaderboardProps) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Leaderboard</h2>
        <Badge variant="outline">
          Your Rank: #{currentUserRank}
        </Badge>
      </div>
      
      <Card className="bg-card border-border">
        <div className="p-6">
          <div className="space-y-4">
            {entries.map((entry, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-4 rounded-lg transition-all duration-200 hover:scale-[1.01] border ${getRankBackground(entry.rank, entry.isCurrentUser || false)}`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 min-w-[60px]">
                    {getRankIcon(entry.rank)}
                    <Badge variant={getRankBadgeVariant(entry.rank)}>
                      #{entry.rank}
                    </Badge>
                  </div>
                  
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={entry.avatar} alt={entry.name} />
                    <AvatarFallback>{entry.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-semibold truncate ${
                        entry.isCurrentUser ? 'text-primary' : 'text-foreground'
                      }`}>
                        {entry.name}
                      </h3>
                      {entry.isCurrentUser && (
                        <Badge variant="default" className="text-xs">You</Badge>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm text-muted-foreground">
                      <span>{entry.position}</span>
                      <span className="hidden sm:inline">•</span>
                      <span>{entry.department}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right space-y-1">
                  <div className="text-lg font-bold text-foreground">
                    {entry.score.toFixed(1)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {entry.completionTime}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
      
      <Card className="p-4 bg-muted/30 border-border">
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Rankings are updated in real-time based on overall interview performance scores.
          </p>
          <p className="text-xs text-muted-foreground">
            Scores are calculated from communication skills, technical knowledge, and behavioral assessments.
          </p>
        </div>
      </Card>
    </div>
  );
};