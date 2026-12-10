// Replace this empty list with verified milestones: { label, title, description }.
// The existing customer journey remains visible until the workshop supplies its history.
export const workshopHistory = [];

export const customerJourney = [
  {label:'01',title:'Listen & inspect',description:'Start with the driver’s symptoms, vehicle context and visible condition.'},
  {label:'02',title:'Diagnose',description:'Checks and scanning help narrow the problem instead of guessing at parts.'},
  {label:'03',title:'Explain & repair',description:'Discuss what matters, agree on the work and service with purpose.'},
  {label:'04',title:'Review',description:'Talk through what was addressed and what deserves attention next.'},
];

export function aboutTimeline(history = workshopHistory) {
  return history.length ? {isHistory:true,items:history} : {isHistory:false,items:customerJourney};
}
