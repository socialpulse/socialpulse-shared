import Sanscript from '@indic-transliteration/sanscript';
export const discussionLanguages = [
  {code:'en',label:'English',script:null},{code:'hi',label:'Hindi',script:'devanagari'},
  {code:'ml',label:'Malayalam',script:'malayalam'},{code:'mr',label:'Marathi',script:'devanagari'},
  {code:'kok',label:'Konkani (Devanagari)',script:'devanagari'},
  {code:'ta',label:'Tamil',script:'tamil'},{code:'te',label:'Telugu',script:'telugu'},
  {code:'kn',label:'Kannada',script:'kannada'},{code:'bn',label:'Bengali',script:'bengali'},
  {code:'gu',label:'Gujarati',script:'gujarati'},{code:'pa',label:'Punjabi',script:'gurmukhi'},
  {code:'or',label:'Odia',script:'oriya'},{code:'ur',label:'Urdu (keyboard)',script:null},
];
export function phoneticText(text:string,language:string) {
  const script=discussionLanguages.find(l=>l.code===language)?.script;
  return script ? Sanscript.t(text,'itrans',script) : text;
}