import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  Modal, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from "@expo/vector-icons"; 
import DateTimePicker from '@react-native-community/datetimepicker';
import { useClasses, ClassItem } from "../contexts/ClassContext";
import { SafeAreaView } from 'react-native-safe-area-context';

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ClassListScreen() {
  const router = useRouter();
  const { classes, addClass, deleteClass, updateClass } = useClasses();

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isModalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  

  const [formName, setFormName] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formStudentCount, setFormStudentCount] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
 
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());

  const [pickerMode, setPickerMode] = useState<'none' | 'start' | 'end'>('none');

  const theme = {
    bg: isDarkMode ? '#0f1720' : '#F3F4F6',
    card: isDarkMode ? '#1F2937' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#111827',
    subText: isDarkMode ? '#9CA3AF' : '#6B7280',
    inputBg: isDarkMode ? '#374151' : '#E5E7EB',
    primary: "#0A4D68",
  };

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) setSelectedDays(selectedDays.filter(d => d !== day));
    else setSelectedDays([...selectedDays, day]);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormName(''); setFormLocation(''); setFormStudentCount('0');
    setSelectedDays([]); 
    setStartTime(new Date());
    setEndTime(new Date());
    setModalVisible(true);
  };

  const openEditModal = (item: ClassItem) => {
    setEditingId(item.id);
    setFormName(item.title);
    setFormLocation(item.location);
    setFormStudentCount(item.students.toString());
    setSelectedDays(item.days);
 
    setStartTime(new Date());
    setEndTime(new Date());
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!formName || selectedDays.length === 0) return;

    const timeRange = `${formatTime(startTime)} - ${formatTime(endTime)}`;
    const studentNum = parseInt(formStudentCount) || 0;

    const classData: ClassItem = {
      id: editingId || Date.now().toString(),
      title: formName,
      time: timeRange,
      location: formLocation || 'Online',
      students: studentNum,
      icon: 'book-outline',
      days: selectedDays,
      status: 'Pending'
    };

    if (editingId) {
      updateClass(editingId, classData);
    } else {
      addClass(classData);
    }
    setModalVisible(false);
  };


  const onTimeChange = (event: any, selectedDate?: Date) => {
 
    if (Platform.OS === 'android') {
      setPickerMode('none');
    }

    if (selectedDate) {
      if (pickerMode === 'start') {
        setStartTime(selectedDate);
      } else if (pickerMode === 'end') {
        setEndTime(selectedDate);
      }
    }
  };

  const handleDelete = (id: string) => {
    deleteClass(id);
  };

  const renderItem = ({ item }: { item: ClassItem }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => router.push({
        pathname: "/student-details",
        params: { classId: item.id, className: item.title, classCode: 'CODE' }
      })}
      style={[styles.card, { backgroundColor: theme.card }]}
    >
      <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#374151' : '#E0F2FE' }]}>
        <Ionicons name={item.icon as any} size={24} color={theme.primary} />
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
        <Text style={[styles.cardSub, { color: theme.subText }]}>
           {item.days.join(', ')} • {item.time}
        </Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => openEditModal(item)}>
           <Ionicons name="create-outline" size={20} color="#3B82F6" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.id)}>
           <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Manage Classes</Text>
        
        <View style={{flexDirection:'row', alignItems:'center'}}>
           <TouchableOpacity onPress={() => router.push('/classhistory')} style={{marginRight: 15}}>
             <Ionicons name="time-outline" size={24} color={theme.text} />
           </TouchableOpacity>
           <TouchableOpacity onPress={() => setIsDarkMode(!isDarkMode)}>
             <Ionicons name={isDarkMode ? "sunny" : "moon"} size={24} color={theme.text} />
           </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.searchContainer, { backgroundColor: theme.inputBg }]}>
        <Ionicons name="search" size={20} color={theme.subText} style={styles.searchIcon} />
        <TextInput 
          placeholder="Search classes..." placeholderTextColor={theme.subText}
          style={[styles.searchInput, { color: theme.text }]}
          value={searchQuery} onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={classes.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()))}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />
      
      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>

      {/* Modal */}
      <Modal animationType="slide" transparent={true} visible={isModalVisible} onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#1F2937' : '#FFF' }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>{editingId ? 'Edit Class' : 'Add Class'}</Text>
            
            {/* Name & Location */}
            <TextInput style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text }]} placeholder="Class Name" placeholderTextColor={theme.subText} value={formName} onChangeText={setFormName} />
            <TextInput style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text }]} placeholder="Room / Location" placeholderTextColor={theme.subText} value={formLocation} onChangeText={setFormLocation} />
            
            {/* Days */}
            <Text style={{color: theme.subText, marginBottom: 8, fontWeight:'600'}}>Select Days</Text>
            <View style={styles.dayContainer}>
              {WEEKDAYS.map(day => (
                <TouchableOpacity key={day} onPress={() => toggleDay(day)} style={[styles.dayBtn, selectedDays.includes(day) && styles.dayBtnSelected]}>
                  <Text style={[styles.dayText, selectedDays.includes(day) && styles.dayTextSelected]}>{day}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.timeRow}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={{color: theme.subText, marginBottom: 6, fontWeight:'600'}}>Start Time</Text>
                <TouchableOpacity onPress={() => setPickerMode('start')} style={[styles.input, { backgroundColor: theme.inputBg, justifyContent:'center', alignItems:'center', marginBottom: 0 }]}>
                  <Text style={{color: theme.text, fontSize:16, fontWeight:'500'}}>{formatTime(startTime)}</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{color: theme.subText, marginBottom: 6, fontWeight:'600'}}>End Time</Text>
                <TouchableOpacity onPress={() => setPickerMode('end')} style={[styles.input, { backgroundColor: theme.inputBg, justifyContent:'center', alignItems:'center', marginBottom: 0 }]}>
                  <Text style={{color: theme.text, fontSize:16, fontWeight:'500'}}>{formatTime(endTime)}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {pickerMode !== 'none' && (
              <View style={{marginTop: 20}}>
                 {Platform.OS === 'ios' && (
                   <View style={{alignItems:'flex-end', marginBottom: 10}}>
                     <TouchableOpacity onPress={() => setPickerMode('none')}>
                       <Text style={{color:theme.primary, fontWeight:'bold', fontSize:16}}>Done</Text>
                     </TouchableOpacity>
                   </View>
                 )}
                 <DateTimePicker 
                   value={pickerMode === 'start' ? startTime : endTime} 
                   mode="time" 
                   display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                   onChange={onTimeChange} 
                   textColor={theme.text} 
                 />
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                <Text style={{ color: theme.subText, fontWeight:'600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
                <Text style={{ color: '#FFF', fontWeight:'bold' }}>Save Class</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  header: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10
  },
  headerTitle: {
    fontSize: 24,
     fontWeight: '800' 
    },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    paddingHorizontal: 15,
    height: 50
  },
  searchIcon: {
     marginRight: 10
     },
  searchInput: {
     flex: 1,
     height: '100%',
     fontSize: 16
   },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15
  },
  cardContent: {
    flex: 1
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2
  },
  cardSub: {
    fontSize: 13
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10
  },
  actionBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)'
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#0A4D68',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6
  },

  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 25,
    paddingBottom: 50
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20
  },
  input: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 30
  },
  cancelBtn: {
    marginRight: 20,
    padding: 10
  },
  saveBtn: {
    backgroundColor: '#0A4D68',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12
  },

  dayContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15
  },
  dayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center'
  },
  dayBtnSelected: {
    backgroundColor: '#0A4D68'
  },
  dayText: {
    fontSize: 12,
    color: '#333'
  },
  dayTextSelected: {
    color: '#FFF',
    fontWeight: 'bold'
  },

  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5
  },
});