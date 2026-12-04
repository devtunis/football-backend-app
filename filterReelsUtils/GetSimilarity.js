export function GetSimilarity(videoA, videoB) {
videoA = new Set(videoA); 
const similar = videoB.some(tag => videoA.has(tag))
return similar? true : false
}
