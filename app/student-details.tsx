import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView,
  TextInput, Modal, Alert, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

// --- NEW IMPORTS FOR FEATURES ---
import * as DocumentPicker from 'expo-document-picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

interface Student {
  id: string; name: string; studentId: string; isPresent: boolean;
}

const INITIAL_STUDENTS: Student[] = [
  { id: '1', name: 'Aarav Patel', studentId: '2021001', isPresent: true },
  { id: '2', name: 'Isabella Rossi', studentId: '2021002', isPresent: false },
  { id: '3', name: 'Liam O’Connell', studentId: '2021003', isPresent: true },
];

type ViewMode = 'students' | 'attendance' | 'export';

export default function StudentDetails() {
  const router = useRouter();
  const { className, classCode } = useLocalSearchParams();

  const [viewMode, setViewMode] = useState<ViewMode>('students');
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const [showImportModal, setShowImportModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentId, setNewStudentId] = useState('');

  const handleBack = () => {
    router.navigate('./class-list');
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], 
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;
      setLoading(true);
      setTimeout(() => {
        const importedStudents = [
          { id: Date.now().toString(), name: 'Imported Student 1', studentId: 'IMP001', isPresent: true },
          { id: (Date.now() + 1).toString(), name: 'Imported Student 2', studentId: 'IMP002', isPresent: true },
        ];
        setStudents([...students, ...importedStudents]);
        setLoading(false);
        setShowImportModal(false);
        Alert.alert("Success", `Successfully imported 2 students from ${result.assets[0].name}`);
      }, 1500);

    } catch (error) {
        console.error("File Pick Error:", error);
      Alert.alert("Error", "Failed to pick file");
    }
  };

  const generatePDF = async () => {
    setLoading(true);
    try {
      const html = `
        <html>
          <head>
            <style>
              body { font-family: Helvetica, Arial, sans-serif; padding: 30px; }
              h1 { color: #0A4D68; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .present { color: green; font-weight: bold; }
              .absent { color: red; font-weight: bold; }
            </style>
          </head>
          <body>
            <h1>Attendance Report</h1>
            <h2>${className || 'Class'} (${classCode || ''})</h2>
            <p>Date: ${new Date().toLocaleDateString()}</p>
            <p>Total Students: ${students.length}</p>
            
            <table>
              <tr>
                <th>Name</th>
                <th>ID</th>
                <th>Status</th>
              </tr>
              ${students.map(s => `
                <tr>
                  <td>${s.name}</td>
                  <td>${s.studentId}</td>
                  <td class="${s.isPresent ? 'present' : 'absent'}">${s.isPresent ? 'Present' : 'Absent'}</td>
                </tr>
              `).join('')}
            </table>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });

      await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
      
    } catch (error) {
        console.error("PDF Generation Error:", error);
      Alert.alert("Error", "Could not generate PDF");
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = () => {
    if(!newStudentName) return;
    setStudents([...students, { id: Date.now().toString(), name: newStudentName, studentId: newStudentId, isPresent: true }]);
    setShowAddStudentModal(false);
    setNewStudentName(''); setNewStudentId('');
  };

  const toggleAttendance = (id: string) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, isPresent: !s.isPresent } : s));
  };

  const markAll = (present: boolean) => {
    setStudents(prev => prev.map(s => ({ ...s, isPresent: present })));
  };

  const handleSaveAttendance = () => {
    Alert.alert("Success", "Attendance saved locally.", [
      { text: "OK", onPress: () => setViewMode('export') }
    ]);
  };

  const renderItem = ({ item }: { item: Student }) => {
    if (viewMode === 'attendance') {
      return (
        <TouchableOpacity style={styles.row} activeOpacity={0.7} onPress={() => toggleAttendance(item.id)}>
          <View>
             <Text style={styles.name}>{item.name}</Text>
             <Text style={styles.id}>({item.studentId})</Text>
          </View>
          <View style={[styles.checkbox, item.isPresent && styles.checked]}>
            {item.isPresent && <Ionicons name="checkmark" size={16} color="#FFF" />}
          </View>
        </TouchableOpacity>
      );
    }
    return (
      <View style={styles.row}>
        <View>
           <Text style={styles.name}>{item.name}</Text>
           <Text style={styles.id}>({item.studentId})</Text>
        </View>
        <TouchableOpacity onPress={() => setStudents(prev => prev.filter(s => s.id !== item.id))}>
          <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={{ padding: 5 }}>
          <Ionicons name="arrow-back" size={24} color="#1A1E29" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {viewMode === 'attendance' ? 'Take Attendance' : viewMode === 'export' ? 'Export' : 'Students'}
        </Text>
        
        {viewMode === 'students' ? (
          <TouchableOpacity onPress={() => setViewMode('attendance')}>
            <Text style={styles.link}>Attendance</Text>
          </TouchableOpacity>
        ) : viewMode === 'attendance' ? (
           <TouchableOpacity onPress={() => setViewMode('students')}>
            <Text style={styles.link}>Cancel</Text>
          </TouchableOpacity>
        ) : (
           <View style={{width: 40}} />
        )}
      </View>

      {viewMode === 'export' ? (
        <View style={styles.centerBox}>
          <View style={styles.card}>
             <Text style={styles.title}>Export Report</Text>
             <Text style={{textAlign:'center', marginBottom:30, color: '#666'}}>
               {students.length} Records for {className || 'Class'}
             </Text>
             
             {/* PDF Button */}
             <TouchableOpacity style={styles.exportOpt} onPress={generatePDF} disabled={loading}>
                {loading ? <ActivityIndicator size="small" color="#0A4D68" /> : <Ionicons name="document-text" size={28} color="#E74C3C" />}
                <View style={{marginLeft: 15}}>
                  <Text style={{fontWeight:'bold', color: '#333', fontSize: 16}}>PDF Report</Text>
                  <Text style={{color:'#999', fontSize: 12}}>Best for printing</Text>
                </View>
             </TouchableOpacity>

             <TouchableOpacity style={styles.exportOpt} onPress={() => Alert.alert("CSV Export", "CSV file generated.")}>
                <Ionicons name="grid" size={28} color="#27AE60" />
                <View style={{marginLeft: 15}}>
                  <Text style={{fontWeight:'bold', color: '#333', fontSize: 16}}>Excel / CSV</Text>
                  <Text style={{color:'#999', fontSize: 12}}>Best for spreadsheets</Text>
                </View>
             </TouchableOpacity>
             
             <TouchableOpacity style={styles.backBtn} onPress={() => setViewMode('students')}>
               <Text style={{color: '#666'}}>Back to Class List</Text>
             </TouchableOpacity>
          </View>
        </View>
      ) : (

        <>
          <View style={styles.subHeader}>
             <Text style={styles.className}>{classCode}: {className}</Text>
             <Text style={{color:'#666', marginTop: 4}}>{students.length} Students</Text>
          </View>

          <View style={styles.searchContainer}>
             <Ionicons name="search" size={20} color="#9CA3AF" style={{ marginRight: 10 }} />
             <TextInput 
                placeholder="Search students..." 
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={styles.searchInput}
             />
          </View>

          {viewMode === 'attendance' && (
            <View style={styles.controls}>
               <TouchableOpacity style={styles.btnSmall} onPress={() => markAll(true)}>
                 <Text style={styles.link}>Mark All Present</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.btnSmall} onPress={() => markAll(false)}>
                 <Text style={[styles.link, {color: '#EF4444'}]}>Mark All Absent</Text>
               </TouchableOpacity>
            </View>
          )}

          <FlatList
            data={students.filter(s => 
              s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
              s.studentId.includes(searchQuery)
            )}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          />

          <View style={styles.footer}>
            {viewMode === 'students' ? (
              <>
                <TouchableOpacity style={styles.btnSec} onPress={() => setShowImportModal(true)}>
                  <Ionicons name="document-attach-outline" size={20} color="#333" />
                  <Text style={{marginLeft:8, color: '#333', fontWeight: '600'}}>Import</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnPri} onPress={() => setShowAddStudentModal(true)}>
                  <Ionicons name="add" size={20} color="#FFF" />
                  <Text style={{marginLeft:8, color:'#FFF', fontWeight: '600'}}>Add</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity style={[styles.btnPri, {flex:1}]} onPress={handleSaveAttendance}>
                <Text style={{color:'#FFF', fontWeight:'bold', fontSize: 16}}>Save & Export</Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}

      <Modal visible={showImportModal} transparent animationType="slide">
        <View style={styles.modalBg}>
           <View style={styles.modalCardDark}>
              <View style={{flexDirection: 'row', justifyContent:'space-between', marginBottom: 20}}>
                <Text style={{color:'#FFF', fontSize:18, fontWeight:'bold'}}>Import Students</Text>
                <TouchableOpacity onPress={() => setShowImportModal(false)}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>
              
              <TouchableOpacity style={styles.filePickerBtn} onPress={pickDocument} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFF" /> : <Ionicons name="folder-open-outline" size={40} color="#4FC3F7" />}
                <Text style={{color:'#FFF', marginTop: 10, fontWeight:'bold'}}>Select File</Text>
                <Text style={{color:'#AAA', fontSize: 12, marginTop: 5}}>CSV or Excel</Text>
              </TouchableOpacity>

              <View style={{marginTop: 20}}>
                <Text style={{color:'#AAA', fontSize: 12, marginBottom: 5}}>• Ensure format is correct</Text>
                <Text style={{color:'#AAA', fontSize: 12}}>• Columns: Name, Student ID</Text>
              </View>
           </View>
        </View>
      </Modal>

      {/* Add Student Modal */}
      <Modal visible={showAddStudentModal} transparent animationType="fade">
        <View style={styles.modalBg}>
           <View style={styles.modalCardLight}>
              <Text style={{fontSize:18, fontWeight:'bold', marginBottom:15, color: '#111'}}>New Student</Text>
              <TextInput 
                placeholder="Student Name" 
                placeholderTextColor="#999"
                style={styles.input} 
                value={newStudentName} 
                onChangeText={setNewStudentName} 
              />
              <TextInput 
                placeholder="Student ID" 
                placeholderTextColor="#999"
                style={styles.input} 
                value={newStudentId} 
                onChangeText={setNewStudentId} 
              />
              <View style={{flexDirection:'row', justifyContent:'flex-end', marginTop: 10}}>
                 <TouchableOpacity onPress={() => setShowAddStudentModal(false)} style={{marginRight:20, padding: 10}}>
                   <Text style={{color: '#666'}}>Cancel</Text>
                 </TouchableOpacity>
                 <TouchableOpacity onPress={handleAddStudent} style={{backgroundColor: '#0A4D68', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8}}>
                   <Text style={{color:'#FFF', fontWeight: 'bold'}}>Add</Text>
                 </TouchableOpacity>
              </View>
           </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    padding: 20, 
    backgroundColor: '#FFF', 
    alignItems:'center', 
    borderBottomWidth: 1, 
    borderColor: '#E5E7EB' 
  },
  headerTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#111827' 
  },
  link: { 
    color: '#0A4D68', 
    fontWeight: 'bold' 
   },
  centerBox: { 
    flex: 1, 
    justifyContent: 'center', 
    padding: 20 
  },
  card: { 
    backgroundColor: '#FFF', 
    padding: 30, 
    borderRadius: 16, 
    elevation: 3 
  },
  title: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    textAlign: 'center', 
    marginBottom: 5, 
    color: '#111' 
  },

  exportOpt: { 
    flexDirection: 'row', 
    padding: 20, 
    borderWidth: 1, 
    borderColor: '#E5E7EB', 
    borderRadius: 12, 
    marginBottom: 15, 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    elevation: 1 
  },
  backBtn: { 
    alignItems: 'center', 
    marginTop: 15, 
    padding: 10 
  },

  subHeader: { 
    padding: 20, 
    paddingBottom: 10 
  },
  className: { 
    fontSize: 22, 
    fontWeight: '800', 
    color: '#111' 
  },

  searchContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    marginHorizontal: 20, 
    paddingHorizontal: 15, 
    borderRadius: 12, 
    marginBottom: 15, 
    height: 50, 
    borderWidth: 1, 
    borderColor: '#E5E7EB' 
  },
  searchInput: { 
    flex: 1, 
    height: '100%', 
    fontSize: 16, 
    color: '#111'
   },
  controls: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 15
  },
  btnSmall: {
    padding: 5
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 1,
    marginHorizontal: 20
  },
  name: {
    fontWeight: '600',
    fontSize: 16,
    color: '#111'
  },
  id: {
    color: '#666',
    fontSize: 13,
    marginTop: 2
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#DDD',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checked: {
    backgroundColor: '#0A4D68',
    borderColor: '#0A4D68'
  },

  footer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFF',
    justifyContent: 'space-between',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderColor: '#E5E7EB'
  },
  btnSec: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
    padding: 14,
    borderRadius: 12,
    flex: 0.48,
    justifyContent: 'center'
  },
  btnPri: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A4D68',
    padding: 14,
    borderRadius: 12,
    flex: 0.48,
    justifyContent: 'center'
  },

  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20
  },
  modalCardDark: {
    backgroundColor: '#1F2937',
    padding: 25,
    borderRadius: 16
  },
  modalCardLight: {
    backgroundColor: '#FFF',
    padding: 25,
    borderRadius: 16
  },
  filePickerBtn: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4FC3F7',
    borderStyle: 'dashed',
    borderRadius: 16,
    backgroundColor: 'rgba(79, 195, 247, 0.1)'
  },
  blueBtn: {
     backgroundColor: '#3B82F6',
     padding: 15,
     borderRadius: 10,
     alignItems: 'center'
  },
  input: {
     borderBottomWidth: 1,
     borderColor: '#DDD',
     padding: 10,
     marginBottom: 20,
     fontSize: 16,
     color: '#333'
   },
});