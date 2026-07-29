import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function Home() {
  return (
    <View style={{ flex: 1, gap: 16, padding: 24, justifyContent: 'center' }}>
      <Text style={{ fontSize: 28, fontWeight: '900' }}>Шанхайн эмнэлгийн туслах</Text>
      <Text>Expo MVP scaffold: API client, shared/domain reuse, SecureStore auth layer бэлэн болно.</Text>
      <Link href="/intake">Зовиур оруулах</Link>
    </View>
  );
}
