import home from './content/directory.mjs';
import subject1 from './content/Data-Structures-and-Algorithms/directory.mjs';
import subject2 from './content/Operating-System/directory.mjs';
import subject3 from './content/Computer-Networks/directory.mjs';
import subject4 from './content/Computer-Organization/directory.mjs';
import subject5 from './content/CSAPP/directory.mjs';
import subject6 from './content/C-Language/directory.mjs';
import { aiSubjects } from './content/AI/directory.mjs';
import subject9 from './content/Development-Environment/directory.mjs';
import interviewDatabase from './content/Interview/Database/directory.mjs';
import interviewCsFundamentals from './content/Interview/CS-Fundamentals/directory.mjs';
import interviewPython from './content/Interview/Python/directory.mjs';
import interviewAiAgent from './content/Interview/AI-Agent/directory.mjs';
import interviewArchitecture from './content/Interview/Architecture/directory.mjs';
import interviewTools from './content/Interview/Tools/directory.mjs';
import interviewTesting from './content/Interview/Testing/directory.mjs';
import interviewCpp from './content/Interview/CPP/directory.mjs';
import interviewGolang from './content/Interview/Golang/directory.mjs';
import interviewJava from './content/Interview/Java/directory.mjs';

export const directoryPages = [
  home,
  subject1,
  subject2,
  subject3,
  subject4,
  subject5,
  subject6,
  ...aiSubjects,
  subject9,
  interviewDatabase,
  interviewCsFundamentals,
  interviewPython,
  interviewAiAgent,
  interviewArchitecture,
  interviewTools,
  interviewTesting,
  interviewCpp,
  interviewGolang,
  interviewJava,
];
