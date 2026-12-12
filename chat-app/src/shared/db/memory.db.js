
export const users = [
  { id: '1', username: 'ahmed', email: 'ahmed@example.com', name: 'Ahmed', password: '123456' },
  { id: '2', username: 'omar', email: 'omar@example.com', name: 'Omar', password: '123456' },
  { id: '3', username: 'sara', email: 'sara@example.com', name: 'Sara', password: '123456' },
  { id: '4', username: 'mona', email: 'mona@example.com', name: 'Mona', password: '123456' },
];

export const friendships = {
  1: ['2', '3', '4'],
  2: ['1', '3'],
  3: ['1', '2', '4'],
  4: ['1', '3'],
};

export const groups = [
  { id: 'g1', name: 'Node.js Class', members: ['1', '2', '3', '4'] },
  { id: 'g2', name: 'Backend Team', members: ['1', '2'] },
  { id: 'g3', name: 'Study Buddies', members: ['1', '3', '4'] },
];

export const messages = [];
