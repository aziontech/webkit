import avatar1 from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
import avatar2 from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
import avatar3 from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
import avatar4 from '@aziontech/ui/assets/placeholder-avatar-4.jpg'
import avatar5 from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
import avatar6 from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
import avatar7 from '@aziontech/ui/assets/placeholder-avatar-7.jpg'
import avatar8 from '@aziontech/ui/assets/placeholder-avatar-8.jpg'
import avatar9 from '@aziontech/ui/assets/placeholder-avatar-9.jpg'
import avatar10 from '@aziontech/ui/assets/placeholder-avatar-10.jpg'

const AVATARS: Record<string, string> = {
  'Jane Doe': avatar1,
  'Ella Grant': avatar1,
  'John Smith': avatar2,
  'Riley Carter': avatar3,
  'Ben Carter': avatar3,
  'Alex Morgan': avatar4,
  'Priya Patel': avatar5,
  'Chloe Park': avatar5,
  'Sam Lee': avatar6,
  'Taylor Reed': avatar7,
  'Amy Chen': avatar7,
  'Jordan Kim': avatar8,
  'David Kim': avatar8,
  'Ethan Brooks': avatar9,
  'Frank Miller': avatar9,
  'Chris Taylor': avatar10
}

const nameOf = (person: string): string =>
  person.includes('@')
    ? (person.split('@')[0] ?? '')
        .split(/[._-]+/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ')
    : person

export const avatarOf = (person: string): string => AVATARS[nameOf(person)] ?? ''
