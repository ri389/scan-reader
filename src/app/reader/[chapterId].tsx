import { useLocalSearchParams } from 'expo-router';

import { Reader } from '@/features/reader/components/Reader';

export default function ReaderScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  // Keyed so that moving to another chapter starts a fresh session.
  return <Reader key={chapterId} chapterId={chapterId} />;
}
