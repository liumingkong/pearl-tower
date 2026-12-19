const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
export const DISASTER_START=74,REBUILD_START=100,STORY_DELAY=40;
// Existing scene animation clocks restart at construction's beginning after the disaster.
// Narration, chapters and the playback clock always use the real story time.
export function sceneTime(t){
 if(t>=238)return t-STORY_DELAY-78;
 if(t>=214)return 120;
 return t>=180?t-STORY_DELAY-54:t>=126?84:t>=REBUILD_START?t-STORY_DELAY:Math.min(t,DISASTER_START);
}
export function disasterAt(t){
 const active=t>=74&&t<100;
 const collapse=active?ease((t-77)/10):0;
 const evacuation=t>=74&&t<100?ease((t-74)/2.5):0;
 const quake=active?(1-ease((t-82)/5))*ease((t-74)/.7):0;
 return {active,evacuation,quake,collapse,integrity:1-collapse,
  wave:active&&t>=82&&t<94?Math.sin(Math.PI*clamp((t-82)/12)):0,
  waveTravel:ease((t-82)/10),flood:active?ease((t-84)/5)*(1-ease((t-93)/7)):0,
  shake:quake*9,ruined:t>=87&&t<100};
}
