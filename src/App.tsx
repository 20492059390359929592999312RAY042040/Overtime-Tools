import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import { categories } from './data/categories';
import { tools } from './data/tools';
import Home from './pages/Home';

// Category pages
import AudioAndMusicPage from './pages/categories/AudioAndMusicPage';
import BusinessAndOrganizationPage from './pages/categories/BusinessAndOrganizationPage';
import CalculatorsPage from './pages/categories/CalculatorsPage';
import ColorAndDesignPage from './pages/categories/ColorAndDesignPage';
import DeveloperToolsPage from './pages/categories/DeveloperToolsPage';
import EducationAndLearningPage from './pages/categories/EducationAndLearningPage';
import EverydayLifePage from './pages/categories/EverydayLifePage';
import FilesAndDocumentsPage from './pages/categories/FilesAndDocumentsPage';
import GeneratorsAndRandomizersPage from './pages/categories/GeneratorsAndRandomizersPage';
import MathAndSciencePage from './pages/categories/MathAndSciencePage';
import SportsAndRecreationPage from './pages/categories/SportsAndRecreationPage';
import TextAndProductivityPage from './pages/categories/TextAndProductivityPage';
import TheLabPage from './pages/categories/TheLabPage';
import TimeAndDatePage from './pages/categories/TimeAndDatePage';
import WorkAndPayrollPage from './pages/categories/WorkAndPayrollPage';

// Tool pages — Calculators
import AverageCalculatorPage from './pages/tools/AverageCalculatorPage';
import BasicCalculatorPage from './pages/tools/BasicCalculatorPage';
import FractionCalculatorPage from './pages/tools/FractionCalculatorPage';
import GraphingCalculatorPage from './pages/tools/GraphingCalculatorPage';
import PercentageCalculatorPage from './pages/tools/PercentageCalculatorPage';
import ScientificCalculatorPage from './pages/tools/ScientificCalculatorPage';

// Tool pages — Time & Date
import CountdownTimerPage from './pages/tools/CountdownTimerPage';
import DateDifferenceCalculatorPage from './pages/tools/DateDifferenceCalculatorPage';
import MetronomePage from './pages/tools/MetronomePage';
import StopwatchPage from './pages/tools/StopwatchPage';
import TimeZoneConverterPage from './pages/tools/TimeZoneConverterPage';
import TimerPage from './pages/tools/TimerPage';
import WorldClockPage from './pages/tools/WorldClockPage';

// Tool pages — Work & Payroll
import CommissionCalculatorPage from './pages/tools/CommissionCalculatorPage';
import HourlyToSalaryCalculatorPage from './pages/tools/HourlyToSalaryCalculatorPage';
import OvertimeCalculatorPage from './pages/tools/OvertimeCalculatorPage';
import PaycheckCalculatorPage from './pages/tools/PaycheckCalculatorPage';
import TimecardCalculatorPage from './pages/tools/TimecardCalculatorPage';
import TipCalculatorPage from './pages/tools/TipCalculatorPage';

// Tool pages — Math & Science
import DistanceConverterPage from './pages/tools/DistanceConverterPage';
import OhmsLawCalculatorPage from './pages/tools/OhmsLawCalculatorPage';
import SpeedConverterPage from './pages/tools/SpeedConverterPage';
import TemperatureConverterPage from './pages/tools/TemperatureConverterPage';
import UnitConverterPage from './pages/tools/UnitConverterPage';
import WeightConverterPage from './pages/tools/WeightConverterPage';

// Tool pages — Text & Productivity
import CharacterCounterPage from './pages/tools/CharacterCounterPage';
import ChecklistBuilderPage from './pages/tools/ChecklistBuilderPage';
import RandomNumberGeneratorPage from './pages/tools/RandomNumberGeneratorPage';
import TextCaseConverterPage from './pages/tools/TextCaseConverterPage';
import TextCleanerPage from './pages/tools/TextCleanerPage';
import WordCounterPage from './pages/tools/WordCounterPage';

// Tool pages — Audio & Music
import BpmTapperPage from './pages/tools/BpmTapperPage';
import DrumMachinePage from './pages/tools/DrumMachinePage';
import ToneGeneratorPage from './pages/tools/ToneGeneratorPage';
import WhiteNoiseGeneratorPage from './pages/tools/WhiteNoiseGeneratorPage';

// Tool pages — Color & Design
import ColorMakerPage from './pages/tools/ColorMakerPage';
import ColorPaletteGeneratorPage from './pages/tools/ColorPaletteGeneratorPage';
import ColorPickerPage from './pages/tools/ColorPickerPage';
import ContrastCheckerPage from './pages/tools/ContrastCheckerPage';
import GradientGeneratorPage from './pages/tools/GradientGeneratorPage';
import HexRgbConverterPage from './pages/tools/HexRgbConverterPage';

// Tool pages — Developer Tools
import Base64EncoderDecoderPage from './pages/tools/Base64EncoderDecoderPage';
import JsonFormatterPage from './pages/tools/JsonFormatterPage';
import JsonValidatorPage from './pages/tools/JsonValidatorPage';
import QrCodeGeneratorPage from './pages/tools/QrCodeGeneratorPage';
import UrlEncoderDecoderPage from './pages/tools/UrlEncoderDecoderPage';
import UuidGeneratorPage from './pages/tools/UuidGeneratorPage';

// Tool pages — Files & Documents
import CsvToJsonConverterPage from './pages/tools/CsvToJsonConverterPage';
import ImageConverterPage from './pages/tools/ImageConverterPage';
import ImageResizerPage from './pages/tools/ImageResizerPage';
import PdfMergerPage from './pages/tools/PdfMergerPage';
import PdfSplitterPage from './pages/tools/PdfSplitterPage';

// Tool pages — Everyday Life
import BillSplitterPage from './pages/tools/BillSplitterPage';
import DiscountCalculatorPage from './pages/tools/DiscountCalculatorPage';
import FuelCostCalculatorPage from './pages/tools/FuelCostCalculatorPage';
import RecipeMeasurementConverterPage from './pages/tools/RecipeMeasurementConverterPage';
import SalesTaxCalculatorPage from './pages/tools/SalesTaxCalculatorPage';
import SavingsCalculatorPage from './pages/tools/SavingsCalculatorPage';

// Tool pages — Education & Learning
import FinalGradeCalculatorPage from './pages/tools/FinalGradeCalculatorPage';
import GpaCalculatorPage from './pages/tools/GpaCalculatorPage';
import GradeCalculatorPage from './pages/tools/GradeCalculatorPage';
import StudyTimerPage from './pages/tools/StudyTimerPage';
import TypingSpeedTestPage from './pages/tools/TypingSpeedTestPage';

// Tool pages — Generators & Randomizers
import CoinFlipperPage from './pages/tools/CoinFlipperPage';
import DiceRollerPage from './pages/tools/DiceRollerPage';
import RandomNameGeneratorPage from './pages/tools/RandomNameGeneratorPage';
import RandomPickerPage from './pages/tools/RandomPickerPage';
import RandomTeamGeneratorPage from './pages/tools/RandomTeamGeneratorPage';
import WheelOfNamesPage from './pages/tools/WheelOfNamesPage';

// Tool pages — Sports & Recreation
import GameClockPage from './pages/tools/GameClockPage';
import RunningPaceCalculatorPage from './pages/tools/RunningPaceCalculatorPage';
import ScoreboardPage from './pages/tools/ScoreboardPage';
import TeamRosterBuilderPage from './pages/tools/TeamRosterBuilderPage';
import TournamentBracketGeneratorPage from './pages/tools/TournamentBracketGeneratorPage';

// Tool pages — Business & Organization
import ExpenseCalculatorPage from './pages/tools/ExpenseCalculatorPage';
import InvoiceBuilderPage from './pages/tools/InvoiceBuilderPage';
import MeetingAgendaBuilderPage from './pages/tools/MeetingAgendaBuilderPage';
import ProjectTimelinePage from './pages/tools/ProjectTimelinePage';
import WorkScheduleBuilderPage from './pages/tools/WorkScheduleBuilderPage';

// Tool pages — The Lab
import GravitySimulatorPage from './pages/tools/GravitySimulatorPage';
import MemoryChallengePage from './pages/tools/MemoryChallengePage';
import ReactionTimeTestPage from './pages/tools/ReactionTimeTestPage';
import SolarSystemExplorerPage from './pages/tools/SolarSystemExplorerPage';
import SoundVisualizerPage from './pages/tools/SoundVisualizerPage';

function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    if (pathname === '/') {
      document.title = 'Overtime Tools — Find it. Click it. Use it.';
      return;
    }

    const matchedCategory = categories.find((c) => c.route === pathname);
    if (matchedCategory) {
      document.title = `${matchedCategory.name} — Overtime Tools`;
      return;
    }

    const matchedTool = tools.find((t) => t.route === pathname);
    if (matchedTool) {
      document.title = `${matchedTool.name} — Overtime Tools`;
      return;
    }

    document.title = 'Overtime Tools';
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteEffects />
      <div className="min-h-screen bg-white text-black dark:bg-black dark:text-white">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />

          {/* 15 Category Routes */}
          <Route path="/calculators" element={<CalculatorsPage />} />
          <Route path="/time-and-date" element={<TimeAndDatePage />} />
          <Route path="/work-and-payroll" element={<WorkAndPayrollPage />} />
          <Route path="/math-and-science" element={<MathAndSciencePage />} />
          <Route path="/text-and-productivity" element={<TextAndProductivityPage />} />
          <Route path="/audio-and-music" element={<AudioAndMusicPage />} />
          <Route path="/color-and-design" element={<ColorAndDesignPage />} />
          <Route path="/developer-tools" element={<DeveloperToolsPage />} />
          <Route path="/files-and-documents" element={<FilesAndDocumentsPage />} />
          <Route path="/everyday-life" element={<EverydayLifePage />} />
          <Route path="/education-and-learning" element={<EducationAndLearningPage />} />
          <Route path="/generators-and-randomizers" element={<GeneratorsAndRandomizersPage />} />
          <Route path="/sports-and-recreation" element={<SportsAndRecreationPage />} />
          <Route path="/business-and-organization" element={<BusinessAndOrganizationPage />} />
          <Route path="/the-lab" element={<TheLabPage />} />

          {/* 83 Unique Tool Routes */}
          {/* Calculators */}
          <Route path="/tools/basic-calculator" element={<BasicCalculatorPage />} />
          <Route path="/tools/scientific-calculator" element={<ScientificCalculatorPage />} />
          <Route path="/tools/graphing-calculator" element={<GraphingCalculatorPage />} />
          <Route path="/tools/percentage-calculator" element={<PercentageCalculatorPage />} />
          <Route path="/tools/fraction-calculator" element={<FractionCalculatorPage />} />
          <Route path="/tools/average-calculator" element={<AverageCalculatorPage />} />

          {/* Time & Date */}
          <Route path="/tools/world-clock" element={<WorldClockPage />} />
          <Route path="/tools/time-zone-converter" element={<TimeZoneConverterPage />} />
          <Route path="/tools/date-difference-calculator" element={<DateDifferenceCalculatorPage />} />
          <Route path="/tools/countdown-timer" element={<CountdownTimerPage />} />
          <Route path="/tools/stopwatch" element={<StopwatchPage />} />
          <Route path="/tools/timer" element={<TimerPage />} />
          <Route path="/tools/metronome" element={<MetronomePage />} />

          {/* Work & Payroll */}
          <Route path="/tools/paycheck-calculator" element={<PaycheckCalculatorPage />} />
          <Route path="/tools/overtime-calculator" element={<OvertimeCalculatorPage />} />
          <Route path="/tools/hourly-to-salary-calculator" element={<HourlyToSalaryCalculatorPage />} />
          <Route path="/tools/timecard-calculator" element={<TimecardCalculatorPage />} />
          <Route path="/tools/tip-calculator" element={<TipCalculatorPage />} />
          <Route path="/tools/commission-calculator" element={<CommissionCalculatorPage />} />

          {/* Math & Science */}
          <Route path="/tools/unit-converter" element={<UnitConverterPage />} />
          <Route path="/tools/temperature-converter" element={<TemperatureConverterPage />} />
          <Route path="/tools/distance-converter" element={<DistanceConverterPage />} />
          <Route path="/tools/weight-converter" element={<WeightConverterPage />} />
          <Route path="/tools/speed-converter" element={<SpeedConverterPage />} />
          <Route path="/tools/ohms-law-calculator" element={<OhmsLawCalculatorPage />} />

          {/* Text & Productivity */}
          <Route path="/tools/word-counter" element={<WordCounterPage />} />
          <Route path="/tools/character-counter" element={<CharacterCounterPage />} />
          <Route path="/tools/text-case-converter" element={<TextCaseConverterPage />} />
          <Route path="/tools/random-number-generator" element={<RandomNumberGeneratorPage />} />
          <Route path="/tools/checklist-builder" element={<ChecklistBuilderPage />} />
          <Route path="/tools/text-cleaner" element={<TextCleanerPage />} />

          {/* Audio & Music */}
          <Route path="/tools/tone-generator" element={<ToneGeneratorPage />} />
          <Route path="/tools/bpm-tapper" element={<BpmTapperPage />} />
          <Route path="/tools/drum-machine" element={<DrumMachinePage />} />
          <Route path="/tools/white-noise-generator" element={<WhiteNoiseGeneratorPage />} />

          {/* Color & Design */}
          <Route path="/tools/color-maker" element={<ColorMakerPage />} />
          <Route path="/tools/color-picker" element={<ColorPickerPage />} />
          <Route path="/tools/hex-rgb-converter" element={<HexRgbConverterPage />} />
          <Route path="/tools/color-palette-generator" element={<ColorPaletteGeneratorPage />} />
          <Route path="/tools/gradient-generator" element={<GradientGeneratorPage />} />
          <Route path="/tools/contrast-checker" element={<ContrastCheckerPage />} />

          {/* Developer Tools */}
          <Route path="/tools/json-formatter" element={<JsonFormatterPage />} />
          <Route path="/tools/json-validator" element={<JsonValidatorPage />} />
          <Route path="/tools/base64-encoder-decoder" element={<Base64EncoderDecoderPage />} />
          <Route path="/tools/url-encoder-decoder" element={<UrlEncoderDecoderPage />} />
          <Route path="/tools/qr-code-generator" element={<QrCodeGeneratorPage />} />
          <Route path="/tools/uuid-generator" element={<UuidGeneratorPage />} />

          {/* Files & Documents */}
          <Route path="/tools/image-resizer" element={<ImageResizerPage />} />
          <Route path="/tools/image-converter" element={<ImageConverterPage />} />
          <Route path="/tools/pdf-merger" element={<PdfMergerPage />} />
          <Route path="/tools/pdf-splitter" element={<PdfSplitterPage />} />
          <Route path="/tools/csv-to-json-converter" element={<CsvToJsonConverterPage />} />

          {/* Everyday Life */}
          <Route path="/tools/discount-calculator" element={<DiscountCalculatorPage />} />
          <Route path="/tools/sales-tax-calculator" element={<SalesTaxCalculatorPage />} />
          <Route path="/tools/fuel-cost-calculator" element={<FuelCostCalculatorPage />} />
          <Route path="/tools/recipe-measurement-converter" element={<RecipeMeasurementConverterPage />} />
          <Route path="/tools/bill-splitter" element={<BillSplitterPage />} />
          <Route path="/tools/savings-calculator" element={<SavingsCalculatorPage />} />

          {/* Education & Learning */}
          <Route path="/tools/gpa-calculator" element={<GpaCalculatorPage />} />
          <Route path="/tools/grade-calculator" element={<GradeCalculatorPage />} />
          <Route path="/tools/final-grade-calculator" element={<FinalGradeCalculatorPage />} />
          <Route path="/tools/typing-speed-test" element={<TypingSpeedTestPage />} />
          <Route path="/tools/study-timer" element={<StudyTimerPage />} />

          {/* Generators & Randomizers */}
          <Route path="/tools/random-name-generator" element={<RandomNameGeneratorPage />} />
          <Route path="/tools/random-team-generator" element={<RandomTeamGeneratorPage />} />
          <Route path="/tools/random-picker" element={<RandomPickerPage />} />
          <Route path="/tools/dice-roller" element={<DiceRollerPage />} />
          <Route path="/tools/coin-flipper" element={<CoinFlipperPage />} />
          <Route path="/tools/wheel-of-names" element={<WheelOfNamesPage />} />

          {/* Sports & Recreation */}
          <Route path="/tools/scoreboard" element={<ScoreboardPage />} />
          <Route path="/tools/game-clock" element={<GameClockPage />} />
          <Route path="/tools/tournament-bracket-generator" element={<TournamentBracketGeneratorPage />} />
          <Route path="/tools/running-pace-calculator" element={<RunningPaceCalculatorPage />} />
          <Route path="/tools/team-roster-builder" element={<TeamRosterBuilderPage />} />

          {/* Business & Organization */}
          <Route path="/tools/invoice-builder" element={<InvoiceBuilderPage />} />
          <Route path="/tools/meeting-agenda-builder" element={<MeetingAgendaBuilderPage />} />
          <Route path="/tools/project-timeline" element={<ProjectTimelinePage />} />
          <Route path="/tools/expense-calculator" element={<ExpenseCalculatorPage />} />
          <Route path="/tools/work-schedule-builder" element={<WorkScheduleBuilderPage />} />

          {/* The Lab */}
          <Route path="/tools/reaction-time-test" element={<ReactionTimeTestPage />} />
          <Route path="/tools/memory-challenge" element={<MemoryChallengePage />} />
          <Route path="/tools/solar-system-explorer" element={<SolarSystemExplorerPage />} />
          <Route path="/tools/gravity-simulator" element={<GravitySimulatorPage />} />
          <Route path="/tools/sound-visualizer" element={<SoundVisualizerPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
