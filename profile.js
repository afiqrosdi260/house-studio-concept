const profile = {
  name: "Your Name",
  email: "",
  github: "",
  linkedin: "",
  resume: ""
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
