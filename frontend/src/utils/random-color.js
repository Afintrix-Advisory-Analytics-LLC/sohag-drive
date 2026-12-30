const colorArray = ["#1E39D6","#121CA4","#0E1340","#8A5E12","#15803D","#B45309","#C0392B","#70788F"]
export function getRandomColor() {
  const randomIndex = Math.floor(Math.random() * colorArray.length)
  return colorArray[randomIndex].trim()
}
