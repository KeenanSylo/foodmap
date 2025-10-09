import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { supabase, getCurrentUser, signOut } from '../../lib/supabase';
import { getMediaWithOCR, deleteMedia } from '../../lib/mediaUpload';
import { Database } from '../../types/database';

type MediaWithRestaurant = Database['public']['Tables']['media']['Row'] & {
  restaurants?: Database['public']['Tables']['restaurants']['Row'] | null;
};

export default function ProfileScreen() {
  const [user, setUser] = useState<any>(null);
  const [media, setMedia] = useState<MediaWithRestaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadUserData();
    loadMedia();
  }, []);

  const loadUserData = async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const loadMedia = async () => {
    try {
      const currentUser = await getCurrentUser();
      if (!currentUser) return;

      const mediaData = await getMediaWithOCR(currentUser.id);
      setMedia(mediaData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load media');
      console.error('Error loading media:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMedia();
    setRefreshing(false);
  };

  const handleDeleteMedia = async (mediaId: string) => {
    Alert.alert(
      'Delete Media',
      'Are you sure you want to delete this media?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteMedia(mediaId);
            if (success) {
              setMedia(media.filter(item => item.id !== mediaId));
              Alert.alert('Success', 'Media deleted successfully');
            } else {
              Alert.alert('Error', 'Failed to delete media');
            }
          },
        },
      ]
    );
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              // Navigation will be handled by the parent component
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'uploaded': return '#f39c12';
      case 'processing': return '#3498db';
      case 'done': return '#27ae60';
      case 'error': return '#e74c3c';
      default: return '#7f8c8d';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'uploaded': return 'Uploaded';
      case 'processing': return 'Processing...';
      case 'done': return 'Complete';
      case 'error': return 'Error';
      default: return 'Unknown';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <TouchableOpacity onPress={handleSignOut} style={styles.signOutButton}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.userInfo}>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <Text style={styles.userStats}>
          {media.length} media items • {media.filter(m => m.status === 'done').length} processed
        </Text>
      </View>

      <View style={styles.mediaSection}>
        <Text style={styles.sectionTitle}>Your Media</Text>
        
        {media.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No media uploaded yet</Text>
            <Text style={styles.emptySubtext}>
              Go to the Import tab to upload your first photo or video
            </Text>
          </View>
        ) : (
          media.map((item) => (
            <View key={item.id} style={styles.mediaItem}>
              <View style={styles.mediaHeader}>
                <View style={styles.mediaInfo}>
                  <Text style={styles.mediaType}>
                    {item.type === 'video' ? '🎥' : '📷'} {item.type.toUpperCase()}
                  </Text>
                  <Text style={styles.mediaSource}>
                    from {item.source_app}
                  </Text>
                </View>
                <View style={styles.mediaActions}>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>
                      {getStatusText(item.status)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteMedia(item.id)}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteButtonText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {item.ocr_text && (
                <View style={styles.ocrSection}>
                  <Text style={styles.ocrLabel}>Extracted Text:</Text>
                  <Text style={styles.ocrText}>{item.ocr_text}</Text>
                </View>
              )}

              {item.restaurants && (
                <View style={styles.restaurantSection}>
                  <Text style={styles.restaurantLabel}>Restaurant:</Text>
                  <Text style={styles.restaurantName}>{item.restaurants.name}</Text>
                  <Text style={styles.restaurantAddress}>{item.restaurants.address}</Text>
                </View>
              )}

              <Text style={styles.mediaDate}>
                Uploaded {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#7f8c8d',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e8ed',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  signOutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#e74c3c',
    borderRadius: 8,
  },
  signOutText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  userInfo: {
    padding: 20,
    backgroundColor: 'white',
    marginBottom: 1,
  },
  userEmail: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  userStats: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  mediaSection: {
    backgroundColor: 'white',
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#95a5a6',
    textAlign: 'center',
  },
  mediaItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e1e8ed',
  },
  mediaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  mediaInfo: {
    flex: 1,
  },
  mediaType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 2,
  },
  mediaSource: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  mediaActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 4,
  },
  deleteButtonText: {
    fontSize: 16,
  },
  ocrSection: {
    marginBottom: 12,
  },
  ocrLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7f8c8d',
    marginBottom: 4,
  },
  ocrText: {
    fontSize: 14,
    color: '#2c3e50',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e8ed',
  },
  restaurantSection: {
    marginBottom: 12,
  },
  restaurantLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7f8c8d',
    marginBottom: 4,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#27ae60',
    marginBottom: 2,
  },
  restaurantAddress: {
    fontSize: 14,
    color: '#2c3e50',
  },
  mediaDate: {
    fontSize: 12,
    color: '#95a5a6',
  },
});
