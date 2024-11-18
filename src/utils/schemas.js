export const bursarySchema = {
  name: '',
  description: '',
  amount: 0,
  deadline: '',
  requirements: [],
  field: '',
  academicLevel: '',
  maxApplicants: 0,
  status: 'active',
  requiredDocuments: [],
  documentTemplates: [],
  verificationRequirements: {
    academicVerification: true,
    financialVerification: true,
    identityVerification: true
  },
  applicationStages: [
    {
      name: 'Document Submission',
      order: 1,
      required: true
    },
    {
      name: 'Academic Verification',
      order: 2,
      required: true
    },
    {
      name: 'Financial Assessment',
      order: 3,
      required: true
    },
    {
      name: 'Interview',
      order: 4,
      required: false
    }
  ],
  reviewProcess: {
    academicReview: true,
    financialReview: true,
    documentReview: true,
    interviewRequired: false
  }
};

export const applicationSchema = {
  userId: '',
  bursaryId: '',
  status: 'pending',
  currentStage: 1,
  submittedAt: '',
  documents: {},
  academicInfo: {},
  financialInfo: {},
  personalStatement: '',
  reviewNotes: [],
  verificationStatus: {
    academic: 'pending',
    financial: 'pending',
    documents: 'pending'
  }
}; 