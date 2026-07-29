import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { Activity, Bug, ArrowLeft, Watch, Zap, Award, Target, MessageSquareCode, CheckSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import StressTimeline from '../components/telemetry/StressTimeline.jsx';
import FocusGauge3D from '../components/3d/FocusGauge3D.jsx';
import { STATE_ACCENTS } from '../lib/stressColors';

function hasTelemetry(report) {
  return Array.isArray(report?.stressTimeline) && report.stressTimeline.length > 0;
}

function mergeReportData(serverReport, fallbackReport) {
  if (!fallbackReport) return serverReport;
  const useServerTelemetry = hasTelemetry(serverReport);
  const useServerSuggestions = (serverReport?.suggestionLog?.length || 0) > 0;

  return {
    ...fallbackReport,
    ...serverReport,
    sessionDurationSeconds: Math.max(serverReport?.sessionDurationSeconds || 0, fallbackReport?.sessionDurationSeconds || 0),
    averageStress: useServerTelemetry ? serverReport.averageStress : fallbackReport.averageStress,
    peakStress: useServerTelemetry ? serverReport.peakStress : fallbackReport.peakStress,
    stateBreakdown: useServerTelemetry ? serverReport.stateBreakdown : fallbackReport.stateBreakdown,
    stressTimeline: useServerTelemetry ? serverReport.stressTimeline : fallbackReport.stressTimeline,
    suggestionLog: useServerSuggestions ? serverReport.suggestionLog : fallbackReport.suggestionLog,
  };
}

function calculateFocusScore(report) {
  if (!report?.stateBreakdown) return 0;
  const { flow = 0, stressed = 0, dead_zone = 0 } = report.stateBreakdown;
  const score = Math.max(0, Math.min(100, (flow * 1.5) - (stressed * 0.8) - (dead_zone * 0.5) + 30));
  return Math.round(score);
}

export default function ReportPage() {
  const { sessionId } = useParams();
  const location = useLocation();
  const fallbackReport = location.state?.reportSnapshot || null;
  const [report, setReport] = useState(fallbackReport);
  const [expandedIndex, setExpandedIndex] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:3000/api/session/${sessionId || 'test'}`)
      .then(async res => {
        if (!res.ok) throw new Error(`Failed to load report (${res.status})`);
        const data = await res.json();
        setReport(mergeReportData(data, fallbackReport));
      })
      .catch(console.error);
  }, [sessionId]);

  if (!report) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-[#F4F4F5] flex items-center justify-center font-mono">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-[#26262A] border-t-[#34D8A6] rounded-full animate-spin" />
          <p className="opacity-50 tracking-widest text-xs uppercase font-medium">Generating Report Constellation...</p>
        </div>
      </div>
    );
  }

  const focusScore = calculateFocusScore(report);
  const accentColor = focusScore > 75 ? STATE_ACCENTS.flow : focusScore > 40 ? STATE_ACCENTS.warning : STATE_ACCENTS.crisis;

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F4F5] p-6 md:p-12 font-inter selection:bg-[#34D8A6]/20">
      <Link 
        to="/editor" 
        className="inline-flex items-center gap-2 text-[#A1A1AA] hover:text-[#F4F4F5] mb-8 transition-colors text-xs font-mono"
      >
        <ArrowLeft size={14} />
        <span>Return to Workspace</span>
      </Link>

      <div className="max-w-5xl mx-auto space-y-12 pb-20">
        
        {/* Editorial Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-[#26262A] pb-8">
          <div className="space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-[#34D8A6]">Session Analytics</span>
            <h1 className="text-4xl md:text-6xl font-space font-medium text-[#F4F4F5]">
              Cognitive Session <br />
              <span className="font-serif italic font-normal text-white/90">Report</span>
            </h1>
            <div className="flex items-center gap-4 text-xs font-mono text-[#A1A1AA] pt-2">
              <span className="flex items-center gap-1.5"><Watch size={12} /> ID: {report.sessionId?.slice(0, 12)}</span>
              <span>•</span>
              <span>{report.language || 'javascript'}</span>
            </div>
          </div>

          {/* 3D Focus Score Gauge */}
          <div className="flex items-center gap-6 p-4 rounded-xl bg-[#121214] border border-[#26262A]">
            <FocusGauge3D score={focusScore} color={accentColor} />
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#52525B]">Performance Index</span>
              <p className="text-sm font-space font-medium text-[#F4F4F5]">
                {focusScore > 75 ? 'Optimal Momentum' : focusScore > 40 ? 'Moderate Focus' : 'Sub-Optimal State'}
              </p>
            </div>
          </div>
        </header>

        {/* Stress & Focus Timeline Chart */}
        <section className="p-6 rounded-xl bg-[#121214] border border-[#26262A] space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-space font-medium text-[#F4F4F5]">Focus & Friction Timeline</h3>
              <p className="text-xs text-[#A1A1AA] font-mono">Real-time stress trajectory across session runtime</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
              <span className="text-xs font-mono text-[#A1A1AA]">Stress %</span>
            </div>
          </div>
          <StressTimeline data={report.stressTimeline} brightColor={accentColor} />
        </section>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#121214] border border-[#26262A] space-y-4">
            <div className="flex justify-between items-start">
              <div className="w-8 h-8 rounded-lg bg-[#18181B] border border-[#26262A] flex items-center justify-center text-[#34D8A6]">
                <Zap size={16} />
              </div>
              <span className="text-[10px] font-mono text-[#52525B] uppercase">Retention</span>
            </div>
            <div>
              <span className="text-4xl font-space font-semibold text-[#F4F4F5]">{report.stateBreakdown?.flow || 0}%</span>
              <p className="text-xs text-[#A1A1AA] mt-1">Flow State Retention</p>
            </div>
            <div className="h-1 w-full bg-[#18181B] rounded-full overflow-hidden">
              <div className="h-full bg-[#34D8A6]" style={{ width: `${report.stateBreakdown?.flow || 0}%` }} />
            </div>
          </div>

          <div className="p-6 rounded-xl bg-[#121214] border border-[#26262A] space-y-4">
            <div className="flex justify-between items-start">
              <div className="w-8 h-8 rounded-lg bg-[#18181B] border border-[#26262A] flex items-center justify-center text-[#F2545B]">
                <Activity size={16} />
              </div>
              <span className="text-[10px] font-mono text-[#52525B] uppercase">Cognitive Load</span>
            </div>
            <div>
              <span className="text-4xl font-space font-semibold text-[#F4F4F5]">
                {(report.stateBreakdown?.stressed || 0) + (report.stateBreakdown?.dead_zone || 0)}%
              </span>
              <p className="text-xs text-[#A1A1AA] mt-1">Friction Duration</p>
            </div>
            <div className="h-1 w-full bg-[#18181B] rounded-full overflow-hidden">
              <div className="h-full bg-[#F2545B]" style={{ width: `${(report.stateBreakdown?.stressed || 0) + (report.stateBreakdown?.dead_zone || 0)}%` }} />
            </div>
          </div>

          <div className="p-6 rounded-xl bg-[#121214] border border-[#26262A] space-y-4">
            <div className="flex justify-between items-start">
              <div className="w-8 h-8 rounded-lg bg-[#18181B] border border-[#26262A] flex items-center justify-center text-[#EAB84B]">
                <Bug size={16} />
              </div>
              <span className="text-[10px] font-mono text-[#52525B] uppercase">Interventions</span>
            </div>
            <div>
              <span className="text-4xl font-space font-semibold text-[#F4F4F5]">{report.totalBugsDetected || 0}</span>
              <p className="text-xs text-[#A1A1AA] mt-1">Patches Surfaced</p>
            </div>
            <div className="h-1 w-full bg-[#18181B] rounded-full overflow-hidden">
              <div className="h-full bg-[#EAB84B]" style={{ width: `${Math.min(100, (report.totalBugsDetected || 0) * 20)}%` }} />
            </div>
          </div>
        </div>

        {/* AI Interventions Timeline & Pull Quote */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#F4F4F5] font-space font-medium border-b border-[#26262A] pb-3">
              <MessageSquareCode size={18} className="text-[#34D8A6]" />
              <h3>Assistant Interventions</h3>
            </div>
            
            <div className="space-y-3">
              {report.suggestionLog && report.suggestionLog.length > 0 ? (
                report.suggestionLog.map((log, i) => (
                  <div 
                    key={i}
                    onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                    className="p-4 rounded-xl bg-[#121214] border border-[#26262A] hover:border-[#3F3F46] cursor-pointer transition-all space-y-2"
                  >
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-[#34D8A6]">{log.intent}</span>
                      <span className="text-[#52525B]">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-xs text-[#A1A1AA] line-clamp-2">{log.suggestion}</p>
                    {expandedIndex === i && log.suggestedCode && (
                      <pre className="p-3 mt-2 rounded bg-[#0A0A0B] border border-[#26262A] text-[11px] font-mono text-[#34D8A6] overflow-x-auto">
                        {log.suggestedCode}
                      </pre>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-8 rounded-xl bg-[#121214] border border-[#26262A] text-center text-xs text-[#52525B] font-mono">
                  No interventions required during this session.
                </div>
              )}
            </div>
          </div>

          {/* Editorial Pull Quote Analyst Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#F4F4F5] font-space font-medium border-b border-[#26262A] pb-3">
              <Target size={18} className="text-[#EAB84B]" />
              <h3>Analyst Synthesis</h3>
            </div>
            <div className="p-8 rounded-xl bg-[#121214] border border-[#26262A] space-y-4">
              <blockquote className="font-serif italic text-lg text-[#F4F4F5] leading-relaxed border-l-2 border-[#34D8A6] pl-4">
                "Your session maintained optimal momentum. The typing pause detected at the 18-minute mark was smoothly resolved by an anchored Gemini patch."
              </blockquote>
              <p className="text-xs font-mono text-[#A1A1AA]">
                Productivity metric remains +14% above baseline.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
