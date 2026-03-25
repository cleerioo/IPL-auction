// Enhanced IPL Player Database with Stats, Ratings, and Player Photos
// Roles: BAT, BOWL, AR, WK
// Images from Cricbuzz CDN

// Generate Cricbuzz image URL from imageId and name
export function getPlayerImageUrl(player) {
  if (player.imageId) {
    const slug = player.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    return `https://static.cricbuzz.com/a/img/v1/152x152/i1/c${player.imageId}/${slug}.jpg`;
  }
  return null;
}

const players = [
  // === CHENNAI SUPER KINGS (CSK) ===
  { id: 1, name: "Ruturaj Gaikwad", role: "BAT", team: "CSK", country: "India", basePrice: 200, rating: 4, imageId: "591328", stats: { matches: 60, runs: 2005, avg: 37.1, sr: 136.2, wickets: 0, eco: 0 }},
  { id: 2, name: "Devon Conway", role: "BAT", team: "CSK", country: "New Zealand", basePrice: 100, rating: 4, imageId: "554922", stats: { matches: 20, runs: 672, avg: 35.4, sr: 132.5, wickets: 0, eco: 0 }},
  { id: 3, name: "Ajinkya Rahane", role: "BAT", team: "CSK", country: "India", basePrice: 50, rating: 3, imageId: "170699", stats: { matches: 100, runs: 2330, avg: 27.4, sr: 120.8, wickets: 0, eco: 0 }},
  { id: 4, name: "Shivam Dube", role: "AR", team: "CSK", country: "India", basePrice: 100, rating: 4, imageId: "553404", stats: { matches: 55, runs: 1100, avg: 30.5, sr: 148.6, wickets: 8, eco: 9.2 }},
  { id: 5, name: "Moeen Ali", role: "AR", team: "CSK", country: "England", basePrice: 100, rating: 4, imageId: "226523", stats: { matches: 35, runs: 830, avg: 28.6, sr: 147.5, wickets: 15, eco: 7.8 }},
  { id: 6, name: "Ravindra Jadeja", role: "AR", team: "CSK", country: "India", basePrice: 200, rating: 5, imageId: "170693", stats: { matches: 210, runs: 2756, avg: 26.5, sr: 130.2, wickets: 150, eco: 7.6 }},
  { id: 7, name: "MS Dhoni", role: "WK", team: "CSK", country: "India", basePrice: 200, rating: 5, imageId: "170677", stats: { matches: 264, runs: 5243, avg: 38.2, sr: 135.1, wickets: 0, eco: 0 }},
  { id: 8, name: "Deepak Chahar", role: "BOWL", team: "CSK", country: "India", basePrice: 100, rating: 4, imageId: "478666", stats: { matches: 72, runs: 168, avg: 14.0, sr: 110.5, wickets: 80, eco: 7.8 }},
  { id: 9, name: "Tushar Deshpande", role: "BOWL", team: "CSK", country: "India", basePrice: 50, rating: 3, imageId: "554940", stats: { matches: 30, runs: 20, avg: 6.7, sr: 85.0, wickets: 35, eco: 9.1 }},
  { id: 10, name: "Matheesha Pathirana", role: "BOWL", team: "CSK", country: "Sri Lanka", basePrice: 75, rating: 4, imageId: "620026", stats: { matches: 15, runs: 5, avg: 5.0, sr: 71.4, wickets: 22, eco: 7.5 }},
  { id: 11, name: "Maheesh Theekshana", role: "BOWL", team: "CSK", country: "Sri Lanka", basePrice: 75, rating: 3, imageId: "560612", stats: { matches: 20, runs: 12, avg: 6.0, sr: 80.0, wickets: 20, eco: 7.2 }},
  { id: 12, name: "Rachin Ravindra", role: "AR", team: "CSK", country: "New Zealand", basePrice: 100, rating: 3, imageId: "612420", stats: { matches: 10, runs: 180, avg: 22.5, sr: 125.0, wickets: 5, eco: 8.5 }},
  { id: 13, name: "Shardul Thakur", role: "AR", team: "CSK", country: "India", basePrice: 75, rating: 3, imageId: "479716", stats: { matches: 80, runs: 350, avg: 15.2, sr: 135.3, wickets: 76, eco: 8.8 }},
  { id: 14, name: "Aravelly Avanish", role: "BAT", team: "CSK", country: "India", basePrice: 25, rating: 1, imageId: null, stats: { matches: 2, runs: 15, avg: 7.5, sr: 107.1, wickets: 0, eco: 0 }},
  { id: 15, name: "Nishant Sindhu", role: "AR", team: "CSK", country: "India", basePrice: 25, rating: 2, imageId: null, stats: { matches: 5, runs: 30, avg: 10.0, sr: 115.4, wickets: 2, eco: 9.5 }},

  // === MUMBAI INDIANS (MI) ===
  { id: 16, name: "Rohit Sharma", role: "BAT", team: "MI", country: "India", basePrice: 200, rating: 5, imageId: "616514", stats: { matches: 248, runs: 6211, avg: 30.2, sr: 130.3, wickets: 15, eco: 8.5 }},
  { id: 17, name: "Ishan Kishan", role: "WK", team: "MI", country: "India", basePrice: 150, rating: 4, imageId: "547736", stats: { matches: 70, runs: 2042, avg: 28.4, sr: 135.8, wickets: 0, eco: 0 }},
  { id: 18, name: "Suryakumar Yadav", role: "BAT", team: "MI", country: "India", basePrice: 200, rating: 5, imageId: "482282", stats: { matches: 90, runs: 2644, avg: 32.6, sr: 147.3, wickets: 0, eco: 0 }},
  { id: 19, name: "Tilak Varma", role: "BAT", team: "MI", country: "India", basePrice: 100, rating: 4, imageId: "601710", stats: { matches: 30, runs: 870, avg: 33.5, sr: 140.0, wickets: 3, eco: 8.0 }},
  { id: 20, name: "Hardik Pandya", role: "AR", team: "MI", country: "India", basePrice: 200, rating: 5, imageId: "480299", stats: { matches: 120, runs: 2340, avg: 28.5, sr: 151.2, wickets: 55, eco: 8.8 }},
  { id: 21, name: "Tim David", role: "AR", team: "MI", country: "Australia", basePrice: 100, rating: 4, imageId: "604478", stats: { matches: 25, runs: 450, avg: 30.0, sr: 158.5, wickets: 0, eco: 0 }},
  { id: 22, name: "Jasprit Bumrah", role: "BOWL", team: "MI", country: "India", basePrice: 200, rating: 5, imageId: "480237", stats: { matches: 120, runs: 56, avg: 5.6, sr: 70.0, wickets: 145, eco: 7.4 }},
  { id: 23, name: "Piyush Chawla", role: "BOWL", team: "MI", country: "India", basePrice: 50, rating: 3, imageId: "170684", stats: { matches: 170, runs: 250, avg: 8.3, sr: 105.0, wickets: 160, eco: 7.9 }},
  { id: 24, name: "Gerald Coetzee", role: "BOWL", team: "MI", country: "South Africa", basePrice: 75, rating: 3, imageId: "620006", stats: { matches: 12, runs: 30, avg: 10.0, sr: 130.4, wickets: 15, eco: 9.5 }},
  { id: 25, name: "Romario Shepherd", role: "AR", team: "MI", country: "West Indies", basePrice: 75, rating: 3, imageId: "589834", stats: { matches: 15, runs: 120, avg: 15.0, sr: 145.8, wickets: 12, eco: 9.2 }},
  { id: 26, name: "Naman Dhir", role: "AR", team: "MI", country: "India", basePrice: 25, rating: 2, imageId: null, stats: { matches: 5, runs: 60, avg: 15.0, sr: 125.0, wickets: 1, eco: 10.0 }},
  { id: 27, name: "Nehal Wadhera", role: "BAT", team: "MI", country: "India", basePrice: 50, rating: 2, imageId: "618754", stats: { matches: 8, runs: 110, avg: 15.7, sr: 128.0, wickets: 0, eco: 0 }},
  { id: 28, name: "Dewald Brevis", role: "BAT", team: "MI", country: "South Africa", basePrice: 75, rating: 3, imageId: "618706", stats: { matches: 12, runs: 175, avg: 17.5, sr: 155.3, wickets: 0, eco: 0 }},
  { id: 29, name: "Akash Madhwal", role: "BOWL", team: "MI", country: "India", basePrice: 25, rating: 3, imageId: "618740", stats: { matches: 8, runs: 5, avg: 5.0, sr: 62.5, wickets: 14, eco: 7.8 }},
  { id: 30, name: "Nuwan Thushara", role: "BOWL", team: "MI", country: "Sri Lanka", basePrice: 50, rating: 2, imageId: "587200", stats: { matches: 8, runs: 3, avg: 3.0, sr: 50.0, wickets: 8, eco: 8.8 }},

  // === ROYAL CHALLENGERS BENGALURU (RCB) ===
  { id: 31, name: "Virat Kohli", role: "BAT", team: "RCB", country: "India", basePrice: 200, rating: 5, imageId: "616517", stats: { matches: 252, runs: 7579, avg: 37.2, sr: 131.6, wickets: 4, eco: 8.0 }},
  { id: 32, name: "Faf du Plessis", role: "BAT", team: "RCB", country: "South Africa", basePrice: 100, rating: 4, imageId: "171193", stats: { matches: 115, runs: 3403, avg: 31.2, sr: 135.8, wickets: 0, eco: 0 }},
  { id: 33, name: "Glenn Maxwell", role: "AR", team: "RCB", country: "Australia", basePrice: 150, rating: 4, imageId: "226525", stats: { matches: 110, runs: 2460, avg: 24.6, sr: 154.8, wickets: 25, eco: 8.2 }},
  { id: 34, name: "Rajat Patidar", role: "BAT", team: "RCB", country: "India", basePrice: 75, rating: 4, imageId: "591330", stats: { matches: 15, runs: 390, avg: 32.5, sr: 155.0, wickets: 0, eco: 0 }},
  { id: 35, name: "Dinesh Karthik", role: "WK", team: "RCB", country: "India", basePrice: 100, rating: 4, imageId: "170685", stats: { matches: 232, runs: 4377, avg: 25.7, sr: 132.3, wickets: 0, eco: 0 }},
  { id: 36, name: "Mohammed Siraj", role: "BOWL", team: "RCB", country: "India", basePrice: 150, rating: 4, imageId: "546284", stats: { matches: 68, runs: 55, avg: 5.5, sr: 73.3, wickets: 72, eco: 8.6 }},
  { id: 37, name: "Wanindu Hasaranga", role: "AR", team: "RCB", country: "Sri Lanka", basePrice: 100, rating: 4, imageId: "554710", stats: { matches: 22, runs: 120, avg: 13.3, sr: 128.6, wickets: 28, eco: 7.4 }},
  { id: 38, name: "Yash Dayal", role: "BOWL", team: "RCB", country: "India", basePrice: 50, rating: 3, imageId: "591364", stats: { matches: 18, runs: 10, avg: 5.0, sr: 55.6, wickets: 18, eco: 9.0 }},
  { id: 39, name: "Karn Sharma", role: "BOWL", team: "RCB", country: "India", basePrice: 25, rating: 2, imageId: "187056", stats: { matches: 45, runs: 55, avg: 5.5, sr: 96.5, wickets: 32, eco: 8.1 }},
  { id: 40, name: "Reece Topley", role: "BOWL", team: "RCB", country: "England", basePrice: 75, rating: 3, imageId: "480568", stats: { matches: 8, runs: 5, avg: 5.0, sr: 55.6, wickets: 10, eco: 8.2 }},
  { id: 41, name: "Cameron Green", role: "AR", team: "RCB", country: "Australia", basePrice: 150, rating: 4, imageId: "601696", stats: { matches: 15, runs: 285, avg: 23.8, sr: 145.4, wickets: 10, eco: 8.5 }},
  { id: 42, name: "Anuj Rawat", role: "WK", team: "RCB", country: "India", basePrice: 25, rating: 2, imageId: "571750", stats: { matches: 15, runs: 120, avg: 12.0, sr: 115.4, wickets: 0, eco: 0 }},
  { id: 43, name: "Will Jacks", role: "AR", team: "RCB", country: "England", basePrice: 100, rating: 4, imageId: "607534", stats: { matches: 10, runs: 220, avg: 27.5, sr: 175.0, wickets: 8, eco: 7.8 }},
  { id: 44, name: "Suyash Prabhudessai", role: "BAT", team: "RCB", country: "India", basePrice: 25, rating: 2, imageId: "591346", stats: { matches: 10, runs: 85, avg: 12.1, sr: 125.0, wickets: 0, eco: 0 }},
  { id: 45, name: "Himanshu Sharma", role: "AR", team: "RCB", country: "India", basePrice: 25, rating: 1, imageId: null, stats: { matches: 3, runs: 12, avg: 6.0, sr: 100.0, wickets: 1, eco: 10.0 }},

  // === KOLKATA KNIGHT RIDERS (KKR) ===
  { id: 46, name: "Shreyas Iyer", role: "BAT", team: "KKR", country: "India", basePrice: 200, rating: 4, imageId: "479766", stats: { matches: 110, runs: 3127, avg: 32.6, sr: 126.6, wickets: 0, eco: 0 }},
  { id: 47, name: "Venkatesh Iyer", role: "AR", team: "KKR", country: "India", basePrice: 100, rating: 3, imageId: "587802", stats: { matches: 30, runs: 650, avg: 25.0, sr: 128.7, wickets: 10, eco: 8.5 }},
  { id: 48, name: "Andre Russell", role: "AR", team: "KKR", country: "West Indies", basePrice: 200, rating: 5, imageId: "226543", stats: { matches: 116, runs: 2305, avg: 29.2, sr: 177.3, wickets: 72, eco: 9.0 }},
  { id: 49, name: "Sunil Narine", role: "AR", team: "KKR", country: "West Indies", basePrice: 150, rating: 5, imageId: "226551", stats: { matches: 173, runs: 1600, avg: 16.0, sr: 157.8, wickets: 170, eco: 6.7 }},
  { id: 50, name: "Rinku Singh", role: "BAT", team: "KKR", country: "India", basePrice: 100, rating: 4, imageId: "554946", stats: { matches: 35, runs: 720, avg: 36.0, sr: 149.1, wickets: 0, eco: 0 }},
  { id: 51, name: "Phil Salt", role: "WK", team: "KKR", country: "England", basePrice: 150, rating: 4, imageId: "604476", stats: { matches: 15, runs: 435, avg: 33.5, sr: 182.4, wickets: 0, eco: 0 }},
  { id: 52, name: "Nitish Rana", role: "BAT", team: "KKR", country: "India", basePrice: 75, rating: 3, imageId: "480279", stats: { matches: 85, runs: 2050, avg: 27.3, sr: 133.8, wickets: 15, eco: 8.0 }},
  { id: 53, name: "Varun Chakravarthy", role: "BOWL", team: "KKR", country: "India", basePrice: 100, rating: 4, imageId: "554938", stats: { matches: 45, runs: 20, avg: 5.0, sr: 66.7, wickets: 55, eco: 7.2 }},
  { id: 54, name: "Mitchell Starc", role: "BOWL", team: "KKR", country: "Australia", basePrice: 200, rating: 5, imageId: "226519", stats: { matches: 15, runs: 10, avg: 5.0, sr: 71.4, wickets: 18, eco: 8.5 }},
  { id: 55, name: "Harshit Rana", role: "BOWL", team: "KKR", country: "India", basePrice: 50, rating: 3, imageId: "618730", stats: { matches: 12, runs: 15, avg: 7.5, sr: 107.1, wickets: 15, eco: 8.8 }},
  { id: 56, name: "Ramandeep Singh", role: "AR", team: "KKR", country: "India", basePrice: 25, rating: 2, imageId: "591344", stats: { matches: 10, runs: 80, avg: 16.0, sr: 142.9, wickets: 3, eco: 9.0 }},
  { id: 57, name: "Angkrish Raghuvanshi", role: "BAT", team: "KKR", country: "India", basePrice: 25, rating: 2, imageId: null, stats: { matches: 5, runs: 45, avg: 11.3, sr: 120.0, wickets: 0, eco: 0 }},
  { id: 58, name: "Vaibhav Arora", role: "BOWL", team: "KKR", country: "India", basePrice: 25, rating: 2, imageId: "618738", stats: { matches: 8, runs: 5, avg: 5.0, sr: 50.0, wickets: 8, eco: 8.5 }},
  { id: 59, name: "Anukul Roy", role: "AR", team: "KKR", country: "India", basePrice: 25, rating: 2, imageId: "556654", stats: { matches: 5, runs: 10, avg: 5.0, sr: 100.0, wickets: 3, eco: 8.0 }},
  { id: 60, name: "Gus Atkinson", role: "BOWL", team: "KKR", country: "England", basePrice: 100, rating: 3, imageId: "612402", stats: { matches: 8, runs: 20, avg: 10.0, sr: 111.1, wickets: 10, eco: 8.8 }},

  // === DELHI CAPITALS (DC) ===
  { id: 61, name: "Rishabh Pant", role: "WK", team: "DC", country: "India", basePrice: 200, rating: 5, imageId: "547742", stats: { matches: 98, runs: 3284, avg: 35.3, sr: 149.4, wickets: 0, eco: 0 }},
  { id: 62, name: "David Warner", role: "BAT", team: "DC", country: "Australia", basePrice: 150, rating: 5, imageId: "170715", stats: { matches: 180, runs: 6565, avg: 41.2, sr: 140.5, wickets: 0, eco: 0 }},
  { id: 63, name: "Prithvi Shaw", role: "BAT", team: "DC", country: "India", basePrice: 50, rating: 3, imageId: "556670", stats: { matches: 45, runs: 1105, avg: 25.1, sr: 147.2, wickets: 0, eco: 0 }},
  { id: 64, name: "Mitchell Marsh", role: "AR", team: "DC", country: "Australia", basePrice: 150, rating: 4, imageId: "226527", stats: { matches: 15, runs: 220, avg: 22.0, sr: 137.5, wickets: 5, eco: 9.0 }},
  { id: 65, name: "Axar Patel", role: "AR", team: "DC", country: "India", basePrice: 150, rating: 4, imageId: "478656", stats: { matches: 100, runs: 850, avg: 17.0, sr: 127.6, wickets: 100, eco: 7.3 }},
  { id: 66, name: "Kuldeep Yadav", role: "BOWL", team: "DC", country: "India", basePrice: 150, rating: 5, imageId: "482295", stats: { matches: 55, runs: 30, avg: 6.0, sr: 75.0, wickets: 65, eco: 7.6 }},
  { id: 67, name: "Anrich Nortje", role: "BOWL", team: "DC", country: "South Africa", basePrice: 100, rating: 4, imageId: "567978", stats: { matches: 40, runs: 15, avg: 5.0, sr: 68.2, wickets: 48, eco: 7.9 }},
  { id: 68, name: "Khaleel Ahmed", role: "BOWL", team: "DC", country: "India", basePrice: 50, rating: 3, imageId: "554936", stats: { matches: 20, runs: 5, avg: 5.0, sr: 55.6, wickets: 22, eco: 8.5 }},
  { id: 69, name: "Mukesh Kumar", role: "BOWL", team: "DC", country: "India", basePrice: 50, rating: 3, imageId: "591334", stats: { matches: 22, runs: 10, avg: 5.0, sr: 55.6, wickets: 24, eco: 8.3 }},
  { id: 70, name: "Ishant Sharma", role: "BOWL", team: "DC", country: "India", basePrice: 25, rating: 2, imageId: "170689", stats: { matches: 92, runs: 60, avg: 5.5, sr: 60.0, wickets: 72, eco: 8.5 }},
  { id: 71, name: "Abhishek Porel", role: "WK", team: "DC", country: "India", basePrice: 25, rating: 2, imageId: null, stats: { matches: 5, runs: 45, avg: 11.3, sr: 112.5, wickets: 0, eco: 0 }},
  { id: 72, name: "Lalit Yadav", role: "AR", team: "DC", country: "India", basePrice: 25, rating: 2, imageId: "591320", stats: { matches: 15, runs: 120, avg: 15.0, sr: 118.8, wickets: 5, eco: 8.5 }},
  { id: 73, name: "Tristan Stubbs", role: "BAT", team: "DC", country: "South Africa", basePrice: 75, rating: 3, imageId: "618712", stats: { matches: 10, runs: 180, avg: 22.5, sr: 150.0, wickets: 0, eco: 0 }},
  { id: 74, name: "Jake Fraser-McGurk", role: "BAT", team: "DC", country: "Australia", basePrice: 75, rating: 3, imageId: "625818", stats: { matches: 8, runs: 165, avg: 23.6, sr: 225.0, wickets: 0, eco: 0 }},
  { id: 75, name: "Harry Brook", role: "BAT", team: "DC", country: "England", basePrice: 150, rating: 4, imageId: "605428", stats: { matches: 5, runs: 110, avg: 27.5, sr: 157.1, wickets: 0, eco: 0 }},

  // === PUNJAB KINGS (PBKS) ===
  { id: 76, name: "Shikhar Dhawan", role: "BAT", team: "PBKS", country: "India", basePrice: 100, rating: 4, imageId: "170707", stats: { matches: 222, runs: 6769, avg: 34.7, sr: 127.8, wickets: 0, eco: 0 }},
  { id: 77, name: "Jonny Bairstow", role: "WK", team: "PBKS", country: "England", basePrice: 100, rating: 4, imageId: "226537", stats: { matches: 30, runs: 750, avg: 26.8, sr: 142.3, wickets: 0, eco: 0 }},
  { id: 78, name: "Liam Livingstone", role: "AR", team: "PBKS", country: "England", basePrice: 150, rating: 4, imageId: "480565", stats: { matches: 28, runs: 500, avg: 22.7, sr: 165.6, wickets: 8, eco: 8.8 }},
  { id: 79, name: "Sam Curran", role: "AR", team: "PBKS", country: "England", basePrice: 150, rating: 4, imageId: "553384", stats: { matches: 50, runs: 530, avg: 18.3, sr: 135.9, wickets: 45, eco: 8.5 }},
  { id: 80, name: "Jitesh Sharma", role: "WK", team: "PBKS", country: "India", basePrice: 50, rating: 3, imageId: "591302", stats: { matches: 20, runs: 320, avg: 22.9, sr: 160.0, wickets: 0, eco: 0 }},
  { id: 81, name: "Arshdeep Singh", role: "BOWL", team: "PBKS", country: "India", basePrice: 150, rating: 5, imageId: "591282", stats: { matches: 55, runs: 20, avg: 4.0, sr: 57.1, wickets: 65, eco: 8.4 }},
  { id: 82, name: "Kagiso Rabada", role: "BOWL", team: "PBKS", country: "South Africa", basePrice: 150, rating: 5, imageId: "480573", stats: { matches: 50, runs: 25, avg: 5.0, sr: 62.5, wickets: 60, eco: 8.1 }},
  { id: 83, name: "Rahul Chahar", role: "BOWL", team: "PBKS", country: "India", basePrice: 50, rating: 3, imageId: "554930", stats: { matches: 55, runs: 15, avg: 5.0, sr: 60.0, wickets: 55, eco: 7.6 }},
  { id: 84, name: "Nathan Ellis", role: "BOWL", team: "PBKS", country: "Australia", basePrice: 75, rating: 3, imageId: "587796", stats: { matches: 10, runs: 5, avg: 5.0, sr: 55.6, wickets: 12, eco: 8.5 }},
  { id: 85, name: "Harpreet Brar", role: "AR", team: "PBKS", country: "India", basePrice: 50, rating: 3, imageId: "587788", stats: { matches: 25, runs: 80, avg: 10.0, sr: 106.7, wickets: 22, eco: 7.8 }},

  // === RAJASTHAN ROYALS (RR) ===
  { id: 86, name: "Sanju Samson", role: "WK", team: "RR", country: "India", basePrice: 200, rating: 5, imageId: "479704", stats: { matches: 155, runs: 4350, avg: 29.7, sr: 136.5, wickets: 0, eco: 0 }},
  { id: 87, name: "Jos Buttler", role: "WK", team: "RR", country: "England", basePrice: 200, rating: 5, imageId: "226529", stats: { matches: 82, runs: 3350, avg: 39.4, sr: 149.7, wickets: 0, eco: 0 }},
  { id: 88, name: "Yashasvi Jaiswal", role: "BAT", team: "RR", country: "India", basePrice: 150, rating: 5, imageId: "571248", stats: { matches: 30, runs: 1275, avg: 42.5, sr: 163.5, wickets: 0, eco: 0 }},
  { id: 89, name: "Shimron Hetmyer", role: "BAT", team: "RR", country: "West Indies", basePrice: 100, rating: 4, imageId: "553376", stats: { matches: 45, runs: 870, avg: 31.1, sr: 165.4, wickets: 0, eco: 0 }},
  { id: 90, name: "Riyan Parag", role: "AR", team: "RR", country: "India", basePrice: 75, rating: 3, imageId: "556662", stats: { matches: 60, runs: 780, avg: 18.6, sr: 130.0, wickets: 8, eco: 8.5 }},
  { id: 91, name: "Ravichandran Ashwin", role: "BOWL", team: "RR", country: "India", basePrice: 100, rating: 4, imageId: "170681", stats: { matches: 195, runs: 670, avg: 14.8, sr: 113.6, wickets: 180, eco: 7.1 }},
  { id: 92, name: "Yuzvendra Chahal", role: "BOWL", team: "RR", country: "India", basePrice: 100, rating: 4, imageId: "480559", stats: { matches: 142, runs: 60, avg: 4.3, sr: 75.0, wickets: 187, eco: 7.8 }},
  { id: 93, name: "Trent Boult", role: "BOWL", team: "RR", country: "New Zealand", basePrice: 150, rating: 5, imageId: "226535", stats: { matches: 62, runs: 30, avg: 5.0, sr: 55.6, wickets: 68, eco: 8.0 }},
  { id: 94, name: "Sandeep Sharma", role: "BOWL", team: "RR", country: "India", basePrice: 25, rating: 2, imageId: "478672", stats: { matches: 100, runs: 50, avg: 5.0, sr: 62.5, wickets: 100, eco: 8.0 }},
  { id: 95, name: "Avesh Khan", role: "BOWL", team: "RR", country: "India", basePrice: 75, rating: 3, imageId: "587776", stats: { matches: 35, runs: 15, avg: 5.0, sr: 55.6, wickets: 38, eco: 9.2 }},

  // === SUNRISERS HYDERABAD (SRH) ===
  { id: 96, name: "Travis Head", role: "BAT", team: "SRH", country: "Australia", basePrice: 150, rating: 5, imageId: "480569", stats: { matches: 15, runs: 567, avg: 40.5, sr: 191.6, wickets: 0, eco: 0 }},
  { id: 97, name: "Abhishek Sharma", role: "AR", team: "SRH", country: "India", basePrice: 100, rating: 4, imageId: "591272", stats: { matches: 28, runs: 600, avg: 24.0, sr: 165.3, wickets: 5, eco: 8.5 }},
  { id: 98, name: "Heinrich Klaasen", role: "WK", team: "SRH", country: "South Africa", basePrice: 200, rating: 5, imageId: "554724", stats: { matches: 20, runs: 685, avg: 42.8, sr: 171.3, wickets: 0, eco: 0 }},
  { id: 99, name: "Aiden Markram", role: "BAT", team: "SRH", country: "South Africa", basePrice: 100, rating: 3, imageId: "480577", stats: { matches: 25, runs: 350, avg: 17.5, sr: 128.7, wickets: 5, eco: 7.8 }},
  { id: 100, name: "Abdul Samad", role: "AR", team: "SRH", country: "India", basePrice: 50, rating: 3, imageId: "571238", stats: { matches: 35, runs: 380, avg: 15.2, sr: 145.0, wickets: 2, eco: 9.5 }},
  { id: 101, name: "Bhuvneshwar Kumar", role: "BOWL", team: "SRH", country: "India", basePrice: 75, rating: 4, imageId: "170683", stats: { matches: 160, runs: 200, avg: 7.7, sr: 85.5, wickets: 165, eco: 7.3 }},
  { id: 102, name: "Pat Cummins", role: "BOWL", team: "SRH", country: "Australia", basePrice: 200, rating: 5, imageId: "226521", stats: { matches: 30, runs: 180, avg: 18.0, sr: 155.2, wickets: 35, eco: 8.5 }},
  { id: 103, name: "T Natarajan", role: "BOWL", team: "SRH", country: "India", basePrice: 50, rating: 3, imageId: "571252", stats: { matches: 25, runs: 10, avg: 5.0, sr: 55.6, wickets: 25, eco: 8.5 }},
  { id: 104, name: "Marco Jansen", role: "AR", team: "SRH", country: "South Africa", basePrice: 100, rating: 4, imageId: "604472", stats: { matches: 18, runs: 120, avg: 15.0, sr: 133.3, wickets: 20, eco: 8.9 }},
  { id: 105, name: "Nitish Kumar Reddy", role: "AR", team: "SRH", country: "India", basePrice: 50, rating: 3, imageId: "625816", stats: { matches: 8, runs: 150, avg: 21.4, sr: 140.2, wickets: 5, eco: 9.0 }},

  // === GUJARAT TITANS (GT) ===
  { id: 106, name: "Shubman Gill", role: "BAT", team: "GT", country: "India", basePrice: 200, rating: 5, imageId: "554926", stats: { matches: 65, runs: 2180, avg: 37.6, sr: 133.8, wickets: 0, eco: 0 }},
  { id: 107, name: "David Miller", role: "BAT", team: "GT", country: "South Africa", basePrice: 150, rating: 4, imageId: "171199", stats: { matches: 110, runs: 2190, avg: 33.7, sr: 140.4, wickets: 0, eco: 0 }},
  { id: 108, name: "Rashid Khan", role: "BOWL", team: "GT", country: "Afghanistan", basePrice: 200, rating: 5, imageId: "540968", stats: { matches: 92, runs: 320, avg: 16.0, sr: 155.3, wickets: 112, eco: 6.6 }},
  { id: 109, name: "Mohammed Shami", role: "BOWL", team: "GT", country: "India", basePrice: 150, rating: 5, imageId: "479711", stats: { matches: 45, runs: 15, avg: 5.0, sr: 55.6, wickets: 55, eco: 8.0 }},
  { id: 110, name: "Sai Sudharsan", role: "BAT", team: "GT", country: "India", basePrice: 75, rating: 4, imageId: "618724", stats: { matches: 22, runs: 590, avg: 32.8, sr: 130.1, wickets: 0, eco: 0 }},
  { id: 111, name: "Vijay Shankar", role: "AR", team: "GT", country: "India", basePrice: 50, rating: 3, imageId: "480271", stats: { matches: 40, runs: 390, avg: 17.7, sr: 125.0, wickets: 12, eco: 8.5 }},
  { id: 112, name: "Azmatullah Omarzai", role: "AR", team: "GT", country: "Afghanistan", basePrice: 75, rating: 3, imageId: "620022", stats: { matches: 5, runs: 60, avg: 15.0, sr: 136.4, wickets: 5, eco: 8.5 }},
  { id: 113, name: "Mohit Sharma", role: "BOWL", team: "GT", country: "India", basePrice: 50, rating: 3, imageId: "478668", stats: { matches: 80, runs: 45, avg: 5.6, sr: 62.5, wickets: 75, eco: 8.3 }},
  { id: 114, name: "Kane Williamson", role: "BAT", team: "GT", country: "New Zealand", basePrice: 100, rating: 4, imageId: "226545", stats: { matches: 55, runs: 1505, avg: 34.2, sr: 119.4, wickets: 0, eco: 0 }},
  { id: 115, name: "Wriddhiman Saha", role: "WK", team: "GT", country: "India", basePrice: 50, rating: 3, imageId: "170709", stats: { matches: 75, runs: 1350, avg: 23.3, sr: 130.1, wickets: 0, eco: 0 }},

  // === LUCKNOW SUPER GIANTS (LSG) ===
  { id: 116, name: "KL Rahul", role: "WK", team: "LSG", country: "India", basePrice: 200, rating: 5, imageId: "479754", stats: { matches: 120, runs: 4683, avg: 45.5, sr: 134.5, wickets: 0, eco: 0 }},
  { id: 117, name: "Quinton de Kock", role: "WK", team: "LSG", country: "South Africa", basePrice: 150, rating: 5, imageId: "226547", stats: { matches: 78, runs: 2770, avg: 30.8, sr: 140.1, wickets: 0, eco: 0 }},
  { id: 118, name: "Nicholas Pooran", role: "WK", team: "LSG", country: "West Indies", basePrice: 150, rating: 4, imageId: "553406", stats: { matches: 45, runs: 730, avg: 22.8, sr: 155.3, wickets: 0, eco: 0 }},
  { id: 119, name: "Marcus Stoinis", role: "AR", team: "LSG", country: "Australia", basePrice: 150, rating: 4, imageId: "480297", stats: { matches: 30, runs: 650, avg: 27.1, sr: 145.1, wickets: 12, eco: 8.8 }},
  { id: 120, name: "Devdutt Padikkal", role: "BAT", team: "LSG", country: "India", basePrice: 75, rating: 3, imageId: "571246", stats: { matches: 50, runs: 1200, avg: 26.1, sr: 128.5, wickets: 0, eco: 0 }},
  { id: 121, name: "Ayush Badoni", role: "BAT", team: "LSG", country: "India", basePrice: 50, rating: 3, imageId: "601708", stats: { matches: 25, runs: 470, avg: 26.1, sr: 140.3, wickets: 0, eco: 0 }},
  { id: 122, name: "Krunal Pandya", role: "AR", team: "LSG", country: "India", basePrice: 75, rating: 3, imageId: "480257", stats: { matches: 90, runs: 1080, avg: 18.0, sr: 124.3, wickets: 60, eco: 7.5 }},
  { id: 123, name: "Ravi Bishnoi", role: "BOWL", team: "LSG", country: "India", basePrice: 75, rating: 4, imageId: "571244", stats: { matches: 35, runs: 10, avg: 5.0, sr: 55.6, wickets: 38, eco: 7.0 }},
  { id: 124, name: "Mark Wood", role: "BOWL", team: "LSG", country: "England", basePrice: 100, rating: 4, imageId: "480571", stats: { matches: 10, runs: 5, avg: 5.0, sr: 55.6, wickets: 12, eco: 8.2 }},
  { id: 125, name: "Naveen-ul-Haq", role: "BOWL", team: "LSG", country: "Afghanistan", basePrice: 75, rating: 3, imageId: "567992", stats: { matches: 15, runs: 10, avg: 5.0, sr: 55.6, wickets: 18, eco: 8.0 }},

  // === ADDITIONAL MARQUEE PLAYERS ===
  { id: 126, name: "Ben Stokes", role: "AR", team: "POOL", country: "England", basePrice: 200, rating: 5, imageId: "226531", stats: { matches: 50, runs: 950, avg: 24.4, sr: 134.8, wickets: 28, eco: 8.8 }},
  { id: 127, name: "Steve Smith", role: "BAT", team: "POOL", country: "Australia", basePrice: 100, rating: 4, imageId: "170717", stats: { matches: 25, runs: 475, avg: 23.8, sr: 128.4, wickets: 0, eco: 0 }},
  { id: 128, name: "Lockie Ferguson", role: "BOWL", team: "POOL", country: "New Zealand", basePrice: 100, rating: 4, imageId: "480567", stats: { matches: 18, runs: 15, avg: 5.0, sr: 55.6, wickets: 22, eco: 7.5 }},
  { id: 129, name: "Shakib Al Hasan", role: "AR", team: "POOL", country: "Bangladesh", basePrice: 100, rating: 3, imageId: "170711", stats: { matches: 80, runs: 1075, avg: 17.3, sr: 125.0, wickets: 68, eco: 7.5 }},
  { id: 130, name: "Jason Holder", role: "AR", team: "POOL", country: "West Indies", basePrice: 75, rating: 3, imageId: "480565", stats: { matches: 30, runs: 180, avg: 12.0, sr: 115.4, wickets: 30, eco: 8.8 }},
  { id: 131, name: "Alzarri Joseph", role: "BOWL", team: "POOL", country: "West Indies", basePrice: 50, rating: 3, imageId: "553374", stats: { matches: 15, runs: 30, avg: 6.0, sr: 100.0, wickets: 18, eco: 8.5 }},
  { id: 132, name: "Adam Zampa", role: "BOWL", team: "POOL", country: "Australia", basePrice: 75, rating: 3, imageId: "480575", stats: { matches: 12, runs: 5, avg: 5.0, sr: 55.6, wickets: 14, eco: 7.2 }},
  { id: 133, name: "Daryl Mitchell", role: "AR", team: "POOL", country: "New Zealand", basePrice: 100, rating: 4, imageId: "601700", stats: { matches: 10, runs: 215, avg: 26.9, sr: 138.7, wickets: 3, eco: 8.5 }},
  { id: 134, name: "Alex Hales", role: "BAT", team: "POOL", country: "England", basePrice: 75, rating: 3, imageId: "226533", stats: { matches: 15, runs: 345, avg: 24.6, sr: 155.0, wickets: 0, eco: 0 }},
  { id: 135, name: "Haris Rauf", role: "BOWL", team: "POOL", country: "Pakistan", basePrice: 100, rating: 3, imageId: "571242", stats: { matches: 15, runs: 10, avg: 5.0, sr: 55.6, wickets: 18, eco: 8.8 }},
  { id: 136, name: "Shai Hope", role: "WK", team: "POOL", country: "West Indies", basePrice: 75, rating: 3, imageId: "553380", stats: { matches: 5, runs: 110, avg: 22.0, sr: 125.0, wickets: 0, eco: 0 }},
  { id: 137, name: "Adil Rashid", role: "BOWL", team: "POOL", country: "England", basePrice: 75, rating: 3, imageId: "226539", stats: { matches: 10, runs: 15, avg: 5.0, sr: 75.0, wickets: 12, eco: 7.0 }},
  { id: 138, name: "Mustafizur Rahman", role: "BOWL", team: "POOL", country: "Bangladesh", basePrice: 75, rating: 3, imageId: "540972", stats: { matches: 30, runs: 10, avg: 5.0, sr: 55.6, wickets: 32, eco: 7.8 }},
  { id: 139, name: "Glenn Phillips", role: "WK", team: "POOL", country: "New Zealand", basePrice: 75, rating: 3, imageId: "554924", stats: { matches: 8, runs: 145, avg: 20.7, sr: 162.9, wickets: 3, eco: 7.5 }},
  { id: 140, name: "Lungi Ngidi", role: "BOWL", team: "POOL", country: "South Africa", basePrice: 75, rating: 3, imageId: "553398", stats: { matches: 15, runs: 10, avg: 5.0, sr: 55.6, wickets: 18, eco: 8.2 }},
];

// Helper to get initials
export function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

// Format price
export function formatPrice(lakhs) {
  if (lakhs >= 100) {
    return `₹${(lakhs / 100).toFixed(lakhs % 100 === 0 ? 0 : 1)} Cr`;
  }
  return `₹${lakhs}L`;
}

// Get role display name
export function getRoleName(role) {
  const roles = { BAT: 'Batsman', BOWL: 'Bowler', AR: 'All-Rounder', WK: 'Wicketkeeper' };
  return roles[role] || role;
}

// Get role badge class
export function getRoleBadgeClass(role) {
  const classes = { BAT: 'badge-batsman', BOWL: 'badge-bowler', AR: 'badge-allrounder', WK: 'badge-keeper' };
  return classes[role] || '';
}

// Render stars
export function renderStars(rating) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

// Team colors
export const teamColors = {
  CSK: { primary: '#ffd700', bg: 'rgba(255, 215, 0, 0.1)' },
  MI: { primary: '#004ba0', bg: 'rgba(0, 75, 160, 0.1)' },
  RCB: { primary: '#ec1c24', bg: 'rgba(236, 28, 36, 0.1)' },
  KKR: { primary: '#3a225d', bg: 'rgba(58, 34, 93, 0.15)' },
  DC: { primary: '#00008b', bg: 'rgba(0, 0, 139, 0.1)' },
  PBKS: { primary: '#ed1b24', bg: 'rgba(237, 27, 36, 0.1)' },
  RR: { primary: '#ea1a85', bg: 'rgba(234, 26, 133, 0.1)' },
  SRH: { primary: '#ff822a', bg: 'rgba(255, 130, 42, 0.1)' },
  GT: { primary: '#1c1c1c', bg: 'rgba(28, 28, 28, 0.15)' },
  LSG: { primary: '#024da1', bg: 'rgba(2, 77, 161, 0.1)' },
  POOL: { primary: '#64748b', bg: 'rgba(100, 116, 139, 0.1)' },
  UNSOLD: { primary: '#64748b', bg: 'rgba(100, 116, 139, 0.1)' }
};

export const allTeams = ['CSK', 'MI', 'RCB', 'KKR', 'DC', 'PBKS', 'RR', 'SRH', 'GT', 'LSG'];
export const allRoles = ['BAT', 'BOWL', 'AR', 'WK'];

// Fantasy points calculation
export function calculateFantasyPoints(player) {
  const s = player.stats;
  let points = 0;
  points += s.runs * 1;
  points += Math.floor(s.runs / 50) * 8;
  points += Math.floor(s.runs / 100) * 16;
  points += s.wickets * 25;
  if (s.sr > 150) points += 6;
  if (s.eco > 0 && s.eco < 7) points += 6;
  points += s.matches * 4;
  return points;
}

export default players;
