export interface CareerPath {
  id: string;
  name: string;
  category: string;
  description: string | null;
  avgSalary: string | null;
  growthPotential: number | null;
  isActive: boolean;
}

export interface AvoidItem {
  id: string;
  userId: string;
  name: string;
  reason: string | null;
  type: 'skill' | 'career';
  createdAt: string;
}

export interface CreateAvoidRequest {
  name: string;
  reason?: string;
  type: 'skill' | 'career';
}
