const profile = {
  name: "Your Name",
  email: "",
  github: "",
  linkedin: "",
  resume: ""
}

const content = {
  "title": [
    "Your",
    "Role"
  ],
  "intro": "Write a short introduction to your work here.",
  "about": [
    "Introduce yourself and the kind of work you enjoy.",
    "Share a little about your background, your interests and how you approach a project."
  ],
  "experience": [
    [
      "Your role · Company name",
      "Describe your responsibilities and a recent achievement."
    ],
    [
      "Previous role · Company name",
      "Summarize a previous position and what you learned."
    ]
  ],
  "toolkit": [
    [
      "Skills",
      "List your main skills here."
    ],
    [
      "Tools",
      "Add the tools you use in your work."
    ],
    [
      "Education",
      "Degree or qualification · Institution name"
    ]
  ],
  "contact": "Add a short message for people who want to work with you.",
  "contactHint": "your.name@example.com · Add your contact links here."
}

const projects = ['One', 'Two', 'Three', 'Four'].map((number, i) => ({
  name: 'Project ' + number,
  type: i === 3 ? 'Interactive sample' : 'Project category',
  image: ['glass', 'sun', 'orbit0', 'glass'][i],
  summary: i === 3 ? 'Try a local search using a sample design guide.' : 'Describe the project and who it was designed for.',
  role: 'Explain your contribution and what changed as a result.',
  steps: [
    ['Challenge', 'What problem did you set out to solve?'],
    ['Approach', 'Describe the steps you took and the tools you used.'],
    ['Outcome', 'Summarize the results and what you learned.']
  ]
}))
