const now = Date.now();
const min = 60 * 1000, hr = 60 * min, day = 24 * hr;

const mk = (o) => ({
  photos: [],
  recurrence: 'one-time',
  specialInstructions: '',
  requiresVerified: false,
  applicants: [],
  assignedChorerId: null,
  paymentMethods: ['cash', 'venmo', 'zelle'],
  boosted: false,
  payment: null,
  ...o,
});

export function createSeed() {
  const users = [
    { id: 'h1', role: 'homeowner', name: 'Margaret Ellis', email: 'margaret@example.com', sector: 's4', address: '812 Pelican Way', bio: 'Empty-nester who loves a tidy yard. Friendly and flexible on timing.', avatar: '👩‍🦳', rating: 4.9, reviewCount: 23, verified: true, backgroundCheck: false, createdAt: now - 420 * day },
    { id: 'h2', role: 'homeowner', name: 'David Chen', email: 'david@example.com', sector: 's4', address: '204 Heron Ct', bio: 'Busy dad of three. Always have something that needs doing!', avatar: '👨', rating: 4.7, reviewCount: 11, verified: true, backgroundCheck: false, createdAt: now - 200 * day },
    { id: 'h3', role: 'homeowner', name: 'Rosa Martinez', email: 'rosa@example.com', sector: 's7', address: '55 Maple Grove Rd', bio: 'New to the neighborhood, fixing up an old house room by room.', avatar: '👩', rating: 5.0, reviewCount: 6, verified: true, backgroundCheck: false, createdAt: now - 90 * day },
    { id: 'c1', role: 'chorer', name: 'Tyler Brooks', email: 'tyler@example.com', sector: 's4', address: '9 Sandpiper Ln', bio: 'College student, strong back, reliable. Lawn & moving specialist.', avatar: '🧑', rating: 4.8, reviewCount: 34, verified: true, backgroundCheck: true, createdAt: now - 300 * day },
    { id: 'c2', role: 'chorer', name: 'Aisha Patel', email: 'aisha@example.com', sector: 's4', address: '120 Pelican Way', bio: 'Detail-oriented cleaner & pet lover. Background checked.', avatar: '👩‍🦱', rating: 4.95, reviewCount: 48, verified: true, backgroundCheck: true, createdAt: now - 380 * day },
    { id: 'c3', role: 'chorer', name: 'Marcus Webb', email: 'marcus@example.com', sector: 's7', address: '78 Maple Grove Rd', bio: 'Handyman with 10 yrs experience. Repairs, hauling, you name it.', avatar: '🧔', rating: 4.6, reviewCount: 19, verified: true, backgroundCheck: false, createdAt: now - 150 * day },
    { id: 'c4', role: 'chorer', name: 'Jenna Lowe', email: 'jenna@example.com', sector: 's7', address: '12 Birch St', bio: 'Friendly neighbor who loves errands & dog walking.', avatar: '👧', rating: 4.4, reviewCount: 8, verified: false, backgroundCheck: false, createdAt: now - 40 * day },
    { id: 'c5', role: 'chorer', name: 'Omar Haddad', email: 'omar@example.com', sector: 's4', address: '300 Heron Ct', bio: 'Weekend warrior. Pools, lawns, and general labor.', avatar: '👨‍🦰', rating: 4.7, reviewCount: 27, verified: true, backgroundCheck: true, createdAt: now - 260 * day },
    { id: 'adm', role: 'admin', name: 'Platform Admin', email: 'admin@example.com', sector: null, address: 'ChoreNextDoor HQ', bio: '', avatar: '🛡️', rating: 0, reviewCount: 0, verified: true, backgroundCheck: true, createdAt: now - 500 * day },
  ];

  const chores = [
    mk({ id: 'ch1', homeownerId: 'h1', title: 'Mow & edge front lawn', category: 'lawn', description: 'Front lawn is about 1/4 acre. Needs mowing, edging along the driveway, and a quick blow-off of the path. Mower is in the garage.', duration: '1 hr', datetime: now + 1 * day, pay: 45, location: '812 Pelican Way', sector: 's4', status: 'open', boosted: true, createdAt: now - 12 * min }),
    mk({ id: 'ch2', homeownerId: 'h1', title: 'Weekly pool skim & chemicals', category: 'pool', description: 'Recurring pool maintenance — skim, check pH, add chemicals. Supplies on the back patio.', duration: '1 hr', datetime: now + 2 * day, pay: 60, location: '812 Pelican Way', sector: 's4', status: 'open', recurrence: 'weekly', createdAt: now - 2 * hr }),
    mk({ id: 'ch3', homeownerId: 'h2', title: 'Help move a couch & boxes', category: 'moving', description: 'Moving a sofa from the living room to the garage and ~15 boxes. Need someone who can lift. Two people ideal but one strong helper works.', duration: '2 hrs', datetime: now + 3 * day, pay: 80, location: '204 Heron Ct', sector: 's4', status: 'applicants', requiresVerified: true, createdAt: now - 5 * hr, applicants: [{ id: 'a1', choreId: 'ch3', chorerId: 'c1', status: 'pending', appliedAt: now - 4 * hr, message: 'I do moves every week, happy to help!' }, { id: 'a2', choreId: 'ch3', chorerId: 'c5', status: 'pending', appliedAt: now - 3 * hr, message: 'Available and have a dolly.' }] }),
    mk({ id: 'ch4', homeownerId: 'h2', title: 'Deep clean kitchen', category: 'cleaning', description: 'Counters, stovetop, inside microwave, mop floor. About a 2 hour job.', duration: '2 hrs', datetime: now + 1 * day, pay: 70, location: '204 Heron Ct', sector: 's4', status: 'in_progress', assignedChorerId: 'c2', createdAt: now - 1 * day, applicants: [{ id: 'a3', choreId: 'ch4', chorerId: 'c2', status: 'accepted', appliedAt: now - 22 * hr, message: 'Cleaning is my specialty.' }] }),
    mk({ id: 'ch5', homeownerId: 'h1', title: 'Walk Bella (golden retriever) 2x', category: 'pet', description: "Two 30-min walks while I'm at an appointment. Bella is friendly and leash-trained.", duration: '1 hr', datetime: now + 4 * hr, pay: 30, location: '812 Pelican Way', sector: 's4', status: 'open', createdAt: now - 35 * min }),
    mk({ id: 'ch6', homeownerId: 'h3', title: 'Fix leaky bathroom faucet', category: 'repair', description: 'Slow drip from the cold tap. Likely a washer. I have basic tools; bring anything specialized.', duration: '1 hr', datetime: now + 2 * day, pay: 55, location: '55 Maple Grove Rd', sector: 's7', status: 'open', createdAt: now - 50 * min }),
    mk({ id: 'ch7', homeownerId: 'h3', title: 'Grocery run + put away', category: 'errands', description: "Pick up a ~30 item list from Publix and put away. I'll reimburse for groceries plus the fee.", duration: '1 hr', datetime: now + 1 * day, pay: 35, location: '55 Maple Grove Rd', sector: 's7', status: 'applicants', createdAt: now - 90 * min, applicants: [{ id: 'a4', choreId: 'ch7', chorerId: 'c4', status: 'pending', appliedAt: now - 60 * min, message: 'I shop here all the time!' }] }),
    mk({ id: 'ch8', homeownerId: 'h3', title: 'Haul yard debris to dump', category: 'labor', description: 'Pile of branches and clippings from the weekend. Need a truck or trailer to haul to the transfer station.', duration: 'Half Day', datetime: now + 5 * day, pay: 120, location: '55 Maple Grove Rd', sector: 's7', status: 'open', createdAt: now - 3 * hr }),
    mk({ id: 'ch9', homeownerId: 'h2', title: 'Power-wash driveway', category: 'labor', description: 'Driveway and front walk. I have a pressure washer.', duration: '2 hrs', datetime: now - 6 * day, pay: 75, location: '204 Heron Ct', sector: 's4', status: 'completed', assignedChorerId: 'c1', createdAt: now - 9 * day, payment: { method: 'venmo', markedPaidAt: now - 5 * day, confirmedAt: now - 5 * day + 10 * min }, applicants: [{ id: 'a5', choreId: 'ch9', chorerId: 'c1', status: 'accepted', appliedAt: now - 8 * day, message: 'On it.' }] }),
    mk({ id: 'ch10', homeownerId: 'h1', title: 'Trim hedges along fence', category: 'lawn', description: 'About 40 ft of hedge. Trimmer provided.', duration: '2 hrs', datetime: now - 10 * day, pay: 65, location: '812 Pelican Way', sector: 's4', status: 'completed', assignedChorerId: 'c5', createdAt: now - 13 * day, applicants: [{ id: 'a6', choreId: 'ch10', chorerId: 'c5', status: 'accepted', appliedAt: now - 12 * day, message: 'Happy to help, Margaret!' }] }),
  ];

  const reviews = [
    { id: 'r1', choreId: 'ch9', reviewerId: 'h2', revieweeId: 'c1', stars: 5, text: 'Driveway looks brand new. Tyler was early and thorough.', tags: ['Punctual', 'Hard worker'], createdAt: now - 5 * day },
    { id: 'r2', choreId: 'ch9', reviewerId: 'c1', revieweeId: 'h2', stars: 5, text: 'Clear instructions, paid promptly.', tags: ['Great communicator'], createdAt: now - 5 * day },
    { id: 'r3', choreId: 'ch10', reviewerId: 'h1', revieweeId: 'c5', stars: 5, text: 'Hedges are crisp. Left the yard spotless.', tags: ['Left yard clean', 'Trustworthy'], createdAt: now - 9 * day },
  ];

  const messages = [
    { id: 'm1', choreId: 'ch4', senderId: 'h2', receiverId: 'c2', text: 'Hi Aisha! Door code is 1432, cleaning supplies are under the sink.', timestamp: now - 23 * hr, read: true },
    { id: 'm2', choreId: 'ch4', senderId: 'c2', receiverId: 'h2', text: "Got it, thank you! I'll be there at 10am sharp.", timestamp: now - 22 * hr, read: true },
    { id: 'm3', choreId: 'ch4', senderId: 'h2', receiverId: 'c2', text: 'Perfect, see you then 😊', timestamp: now - 21 * hr, read: false },
    { id: 'm4', choreId: 'ch9', senderId: 'c1', receiverId: 'h2', text: 'All done — driveway turned out great!', timestamp: now - 5 * day - 2 * hr, read: true },
    { id: 'm5', choreId: 'ch9', senderId: 'h2', receiverId: 'c1', text: 'Looks amazing, thank you Tyler!', timestamp: now - 5 * day, read: true },
  ];

  return { users, chores, reviews, messages, savedByUser: {} };
}
