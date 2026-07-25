export interface EmergencyScript {
  id: string;
  script_text: string;
  status: 'draft' | 'saved';
}

export interface CaregiverAlert {
  id: string;
  assessment_id?: string;
  alert_text: string;
  status: 'pending' | 'approved' | 'suppressed';
  created_at: string;
}

export interface RiskAssessment {
  id: string;
  cognitive_load: 'high' | 'low';
  risk_level: 'none' | 'low' | 'moderate' | 'high' | 'emergency';
  confidence: number;
  reasoning: string;
  signals: string[];
  coping_suggestions?: string[];
  next_suggested_queries?: string[];
  status: 'open' | 'resolved';
  is_private: boolean;
  due_at?: string | null;
  emergency_script?: EmergencyScript | null;
  caregiver_alert?: CaregiverAlert | null;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
  risk_assessment?: RiskAssessment | null;
}

export interface Conversation {
  id: string;
  title: string;
  is_private: boolean;
  created_at: string;
}

export interface CaregiverNote {
  id: string;
  conversation_id: string;
  note_text: string;
  created_at: string;
}

export interface EducationalResource {
  id: string;
  title: string;
  description: string;
  content_url: string;
  tags: string[];
}

export interface Milestone {
  id: string;
  day_count: number;
  title: string;
  acknowledgment_text: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}
