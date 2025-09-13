import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, SafeAreaView, 
  Alert, Dimensions, Modal, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { v4 as uuidv4 } from 'uuid';
import 'react-native-get-random-values'; 
import { Ionicons } from "@expo/vector-icons"; // لإضافة أيقونة 

const { width, height } = Dimensions.get("window");
const fontSize = Math.max(16, Math.min(20, width * 0.05)); // حجم خط أكبر
const paddingSize = width * 0.02; // تقليل البادينج
const borderRadiusSize = width * 0.015; // تقليل الحجم
const categories = ["الكل", "الكتب" ,"الشخصية", "العمل", "الاقتصاد", "الشعر", "البرمجة", "التكنولوجيا", "العامة"];

export default function HomeScreen() {
  
  const [tasks, setTasks] = useState<{ id: string; title: string; category: string; dateTime:string}[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("الكل");
  const [newTask, setNewTask] = useState("");
  const [newCategory, setNewCategory] = useState("الكل"); // التصنيف الافتراضي هو "الكل"
  const [searchQuery, setSearchQuery] = useState("");
  const [modalVisible, setModalVisible] = useState(false); // حالة التحكم في نافذة المودال
  const [about, setAbout] = useState(false);
  const [isReadOnlyModal, setIsReadOnlyModal] = useState(false); // تحديد إذا كان المودال للقراءة فقط
  const [editingTask, setEditingTask] = useState<{ id: string; title: string; category: string; dateTime:string} | null>(null); // المهمة التي يتم تعديلها
  const [inputClear, setInputClear] = useState(""); //لكلمة سر الحذف الكامل
  
  const [isBright, setIsBright] = useState(false); //  السطوع حالة الأيقونة
  const styles = isBright ? stylesDarkMode : stylesLightMode;

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    saveTasks();
  }, [tasks]);

  //AsyncStorageتقوم هذه الدالة بتحميل المهام المخزنة مسبقًا من 
  //وتحديث tasks
  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem("tasks");
      if (storedTasks) {
        const parsedTasks = JSON.parse(storedTasks);
        setTasks(parsedTasks);
      }
    }catch (error) {
      Alert.alert("Error Loading Tasks!!");
    }
  };

  //AsyncStorageتحفظ جميع المهام الحالية في المخزن المحلي عند كل تعديل على القائمة.
  //يتم تحويل المهام إلى وتخزينها في المخزن المحلي
  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem("tasks", JSON.stringify(tasks));
    }catch (error) {
      Alert.alert("Error Saving Tasks!!");
    }
  };

  //تمسح المهام المخزنة
  const clearTasks = async (key : string,category : string) => { //Clear Data , Tasks
    try {
      if("123456789" === key){
        if(category === "الكل"){
          await AsyncStorage.clear();
          setTasks([]);
          Alert.alert("تم مسح جميع المهام بنجاح");
        }else{
          setTasks(tasks.filter((task) => task.category !== category));
          Alert.alert(category + " تم حذف");
        }
      }else Alert.alert("ادخل الارقام من 1 الى 9  للحذف");
    }catch (error) {
      Alert.alert("Error Clear Tasks!!");
    }
  };

  //تضيف مهمة جديدة إلى القائمة.
  //يتم إدراج المهمة الجديدة في بداية المصفوفة (حتى تظهر أولًا في القائمة)
  const addTask = () => {
    if (newTask.trim() === "") {
      Alert.alert("خطأ", "لا يمكن إضافة مهمة فارغة");
      return;
    }
    const newTaskObj = { id: uuidv4(), title: newTask, category: newCategory, dateTime: new Date().toLocaleString()};
    setTasks([newTaskObj, ...tasks]); // إدراج المهمة الجديدة في بداية القائمة
    setNewTask(""); // إعادة تعيين الحقل بعد إضافة المهمة
    setNewCategory("الكل"); // إعادة تعيين التصنيف الافتراضي
    setModalVisible(false); // إغلاق المودال بعد إضافة المهمة
  };

  //تحذف مهمة محددة من القائمة باستخدام المعرف الخاص بها
  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
    setModalVisible(false); // إغلاق المودال بعد الحذف
    setNewTask(""); // إعادة تعيين الحقل بعد التعديل
    setNewCategory("الكل"); // إعادة تعيين التصنيف الافتراضي
    setEditingTask(null); // إعادة تعيين مهمة التعديل
  };

  //تقوم بتعديل مهمة موجودة
  const editTask = () => {
    if (newTask.trim() === "") {
      Alert.alert("خطأ", "لا يمكن تعديل المهمة إلى نص فارغ");
      return;
    }
    setTasks(tasks.map((task) =>
      task.id === editingTask?.id ? { ...task, title: newTask, category: newCategory, dateTime: new Date().toLocaleString()} : task
    ));
    setNewTask(""); // إعادة تعيين الحقل بعد التعديل
    setNewCategory("الكل"); // إعادة تعيين التصنيف الافتراضي
    setModalVisible(false); // إغلاق المودال بعد التعديل
    setEditingTask(null); // إعادة تعيين مهمة التعديل
  };

  //تقوم بتصفية المهام بناءً على التصنيف المختار ونص البحث.
  const filteredTasks = tasks.filter((task) => 
    (selectedCategory === "الكل" || task.category === selectedCategory) && 
    task.title.includes(searchQuery)
  );

  //عند الضغط على زر تعديل لمهمة، يتم وضع بيانات المهمة في الحقول.
  const handleEditClick = (task: { id: string; title: string; category: string; dateTime:string}) => {
    setEditingTask(task); // تعيين المهمة التي سيتم تعديلها
    setNewTask(task.title); // وضع نص المهمة في الحقل
    setNewCategory(task.category); // وضع التصنيف في الـ Picker
    setIsReadOnlyModal(true); // فتح المودال للقراءة فقط
    setModalVisible(true); // فتح المودال
  };

  //للحصول على عدد المهام في تصنيف معين
  const getCategoryCount = (category: string) => 
    tasks.filter(task => task.category === category).length;

  return (
    <SafeAreaView style={styles.container}>

      {/*زر الحول */}
      <TouchableOpacity style={styles.aboutButton} onPress={() => setAbout(true)}> </TouchableOpacity>

      {/*البحث*/}
      <TextInput style={styles.searchInput} placeholder="بحث عن مهمة" value={searchQuery} onChangeText={setSearchQuery}/>

      {/*الرئيسية زر التصنيف الكل  /  زر الاضافة / حالة السطوع*/}
      <View style={styles.categorySelector}>
        {/*زر الاضافة */}
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add-circle" size={fontSize * 2} color="blue" />
        </TouchableOpacity>
        <Picker
          selectedValue={selectedCategory}
          style={styles.picker}
          onValueChange={(itemValue) => setSelectedCategory(itemValue)}
        >
          {categories.map((cat) => (
           <Picker.Item key={cat} label={`${cat} (${cat === "الكل" ? tasks.length : getCategoryCount(cat)})`} value={cat}/>
          ))}
        </Picker>
        {/*حالة السطوع*/}
        <TouchableOpacity style={styles.addButton} onPress={() => setIsBright(!isBright)} >
          <Ionicons name={isBright ? "sunny-outline" : "moon-outline"} size={fontSize * 2} color="blue" />
        </TouchableOpacity>
      </View>

      {/*حاوية المهام*/}
      <FlatList data={filteredTasks} keyExtractor={(item) => item.id} renderItem={({ item }) => (
          <View>
            <Text style={styles.dateText}>{item.dateTime}</Text> 
            <TouchableOpacity onPress={() => handleEditClick(item)}>
                <Text style={styles.readingButton}>قراءة</Text>
            </TouchableOpacity>
            <View style={styles.taskItem}>
              <Text style={[styles.taskText]}>{item.title + '\n' + '\n' + '\n'}</Text>
            </View>
          </View>
        )}
      />

      {/* نافذة المودال للقراءة أو التعديل */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{isReadOnlyModal ? "قراءة المهمة" : (editingTask ? "تعديل مهمة" : "إضافة مهمة جديدة")}</Text>
            </View>
            {/* استخدام ScrollView لتفعيل التمرير داخل TextInput */}
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
              <TextInput
                style={[styles.input, { textAlignVertical: 'top' }]} 
                multiline={true}
                placeholder="اكتب"
                value={newTask}
                onChangeText={setNewTask}
                editable={true} // عدم القدرة على التعديل في حال كانت المهمة للقراءة فقط
              />
            </ScrollView>

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={newCategory}
                style={styles.picker}
                onValueChange={(itemValue) => setNewCategory(itemValue)}
                enabled={!isReadOnlyModal} // تعطيل الـ Picker في حال كانت المهمة للقراءة فقط
              >
                {categories.map((cat) => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>
            <View style={styles.modalFooter}>
              {isReadOnlyModal ? (
                <TouchableOpacity style={styles.button} onPress={() => setIsReadOnlyModal(false)}>
                  <Text style={styles.buttonText}>تعديل</Text>
                </TouchableOpacity>
              ) : (
                <>
                  {editingTask ? (
                    <>
                      <TouchableOpacity style={styles.button} onPress={editTask}>
                        <Text style={styles.buttonText}>تعديل</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.button, { backgroundColor: '#d9534f' }]} onPress={() => deleteTask(editingTask.id)}>
                        <Text style={styles.buttonText}>حذف</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity style={styles.button} onPress={addTask}>
                      <Text style={styles.buttonText}>إضافة</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
              <TouchableOpacity 
                style={[styles.button, { backgroundColor: '#d9534f' }]} 
                onPress={() => {
                  setNewTask("");  // إعادة تعيين الـ TextInput
                  setNewCategory("الكل");  // إعادة تعيين التصنيف
                  setModalVisible(false);  // إغلاق المودال
                  setEditingTask(null); // إعادة تعيين مهمة التعديل
                  setIsReadOnlyModal(false); // إعادة تعيين حالة القراءة
                }}
              >
                <Text style={styles.buttonText}>إغلاق</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* مودل الحول */}
      <Modal
          animationType="slide"
          transparent={true}
          visible={about}
          onRequestClose={() => setAbout(false)}
        >
          <View style={styles.modalAboutOverlay}>
          <View style={styles.modalAboutContainer}>
            <View style={styles.modalAboutHeader}>
              <Text style={styles.modalAboutTitle}>Project : Notebook</Text>
            </View>
              <View style={styles.containerAbout}>
                <Text style={styles.aboutText}>Framework:</Text>
                <Text style={styles.aboutText}>React-Native-Expo - TS</Text>
                <Text style={styles.aboutText}>Programmer:</Text>
                <Text style={styles.aboutText}>Qusai Maher AL-Zaghaibeh</Text>
                <Text style={styles.aboutText}>Date: 3/31/2025</Text>
              </View>
              <View style={styles.modalFooterAbout}>
              <Picker
                selectedValue={selectedCategory}
                style={styles.pickerAbout}
                onValueChange={(itemValue) => setSelectedCategory(itemValue)}
              >
                {categories.map((cat) => (
                <Picker.Item key={cat} label={`${cat} (${cat === "الكل" ? tasks.length : getCategoryCount(cat)})`} value={cat}/>
                ))}
              </Picker>
              <TextInput style={[styles.buttonTextAbout, {backgroundColor: '#d9534f'}]} 
                      value={inputClear} placeholder="123456789" onChangeText={setInputClear}/>
                {/*Button Deleted Clear*/}
                <TouchableOpacity 
                  style={[styles.buttonAbout, { backgroundColor: '#666' }]}
                  onPress={() => {
                    clearTasks(inputClear,selectedCategory); //Clear Data
                    setInputClear("");
                    setAbout(false);
                  }}
                  >
                  <Text style={styles.buttonTextAbout}>حذف جميع المهام</Text>
                </TouchableOpacity>

                {/*Button Close*/}
                <TouchableOpacity 
                  style={[styles.buttonAbout, { backgroundColor: '#d9534f' }]}
                  onPress={() => {
                    setInputClear("");
                    setAbout(false); //Close About Model
                  }}
                  >
                  <Text style={styles.buttonTextAbout}>إغلاق</Text>
                </TouchableOpacity>
              </View>
            </View>
            </View>
      </Modal>
    
    </SafeAreaView>
  );
};

const stylesLightMode = StyleSheet.create({
  container: {
    flex: 1,
    padding: paddingSize * 2,
    backgroundColor: "#f4f4f4",
  },
  searchInput: {
    borderWidth: 0,
    borderColor: "#fff",
    padding: paddingSize,
    borderRadius: borderRadiusSize,
    backgroundColor: "#fff",
    marginBottom: height * 0.001,
    fontSize: fontSize * 0.9, // تقليل حجم الخط هنا
  },
  addButton: {
    backgroundColor: "#007BFF",
    width: 80,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    marginLeft: -7,
  },
  readingButton: {
    backgroundColor: "#007BFF",
    fontSize: fontSize * 1.1,
    borderRadius: borderRadiusSize,
    color: "#fff",
    padding: paddingSize,
    textAlign: 'center',
  },
  aboutButton: {
    backgroundColor: "blue",
    fontSize: fontSize * 1.001,
    borderRadius: borderRadiusSize,
    color: "#fff",
    height: 15,
    textAlign: 'center',
    marginBottom: height * 0.009,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: fontSize,
    textAlign: 'center',
  },
  dateText: {
    fontSize: fontSize * 0.91,
    color: "#222",
    textAlign: "center",
    backgroundColor: "#fff",
    borderRadius: 5, // يجعل الحواف ناعمة
    alignSelf: "center", // يجعل العنصر في المنتصف أفقياً
    marginTop: 5, // يضع العنصر في منتصف الشاشة عمودياً (تعديل القيمة حسب الحاجة)
  },
  categorySelector: {
    flexDirection: "row-reverse", // جعل العناصر تبدأ من اليمين
    alignItems: "center",
    gap: 10, // المسافة بين الزر وقائمة التصنيفات
  },
  taskItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: paddingSize,
    backgroundColor: "#fff",
    marginBottom: height * 0.01,
    borderRadius: borderRadiusSize,
    flexWrap: 'wrap',
  },
  taskText: {
    fontSize: fontSize * 1.35,
    flexWrap: 'wrap', // السماح بلف النص
    maxWidth: '100%',
    fontWeight: "bold",
    marginBottom: 2,
    textAlign: 'right',
  },
  aboutText: {
    fontSize: fontSize * 0.9,
    maxWidth: '100%',
    fontWeight: "bold",
    marginBottom: 2,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 8,
    width: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 25,
    fontWeight: "bold",
  },
  closeButton: {
    fontSize: 18,
    color: "#d9534f",
  },
  input: {
    height: 200,  // تعديل الارتفاع ليكون مناسبًا
    minHeight: 100,  // الحد الأدنى للارتفاع
    borderColor: "#ddd",
    borderWidth: 1,
    marginBottom: 20,
    paddingLeft: 10,
    borderRadius: 5,
    fontSize: 18,
    color: "#000",
    fontWeight: "bold",
  },
  pickerContainer: {
    marginBottom: 20,
    width: "100%",
  },
  picker: {
    height: 60,
    width: "50%",
    fontSize: fontSize,
    fontFamily: 'bold',
  },
  pickerAbout: {
    height: 60,
    width: "70%",
    fontSize: fontSize,
    fontFamily: 'bold',
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    backgroundColor: "#007BFF",
    padding: paddingSize,
    borderRadius: 5,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  modalAboutOverlay: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalAboutContainer: {
    width: width * 0.8, // العرض 80% من عرض الشاشة
    height: height * 0.55, // الارتفاع55% من ارتفاع الشاشة
    backgroundColor: '#fff',
    borderRadius: 40,
    padding: 20,
  },
  modalAboutHeader: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalAboutTitle: {
    fontSize: fontSize * 1.2, 
    fontWeight: 'bold',
    color: "#000",
  },
  containerAbout: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "#f4f4f4",
    marginBottom: 10,
  },
  modalFooterAbout: {
    flex: 0.5,
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  buttonTextAbout: {
    fontSize: fontSize, 
    textAlign: 'center',
    color: 'white',
    marginTop: 5,
  },
  buttonAbout: {
    width: width * 0.5,
    height: height * 0.045,
    borderRadius: 5,
    marginTop: 10,
  },
});

const stylesDarkMode = StyleSheet.create({
  container: {
    flex: 1,
    padding: paddingSize * 2,
    backgroundColor: "#121212", // خلفية داكنة
  },
  searchInput: {
    borderWidth: 0,
    borderColor: "#333",
    padding: paddingSize,
    borderRadius: borderRadiusSize,
    backgroundColor: "#1E1E1E", // خلفية داكنة
    marginBottom: height * 0.001,
    fontSize: fontSize * 0.9,
    color: "#fff", // نص أبيض
  },
  addButton: {
    backgroundColor: "#1E88E5",
    width: 80,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    marginLeft: -10,
  },
  readingButton: {
    backgroundColor: "#1E88E5",
    fontSize: fontSize * 1.1,
    borderRadius: borderRadiusSize,
    color: "#fff",
    padding: paddingSize,
    textAlign: 'center',
  },
  aboutButton: {
    backgroundColor: "#0D47A1",
    fontSize: fontSize * 1.001,
    borderRadius: borderRadiusSize,
    color: "#fff",
    height: 15,
    textAlign: 'center',
    marginBottom: height * 0.009,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: fontSize,
    textAlign: 'center',
  },
  dateText: {
    fontSize: fontSize * 0.91,
    color: "#E0E0E0",
    textAlign: "center",
    backgroundColor: "#1E1E1E",
    borderRadius: 5, // يجعل الحواف ناعمة
    alignSelf: "center", // يجعل العنصر في المنتصف أفقياً
    marginTop: 5, // يضع العنصر في منتصف الشاشة عمودياً (تعديل القيمة حسب الحاجة)
  },
  categorySelector: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  taskItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: paddingSize,
    backgroundColor: "#1E1E1E",
    marginBottom: height * 0.01,
    borderRadius: borderRadiusSize,
    flexWrap: 'wrap',
  },
  taskText: {
    fontSize: fontSize * 1.35,
    flexWrap: 'wrap',
    maxWidth: '100%',
    fontWeight: "bold",
    marginBottom: 2,
    color: "#ffffff",
    textAlign: 'right',
  },
  aboutText: {
    fontSize: fontSize * 0.9,
    maxWidth: '100%',
    fontWeight: "bold",
    marginBottom: 2,
    color: "#ffffff",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)', // ظل أغمق
  },
  modalContainer: {
    backgroundColor: "#1E1E1E",
    padding: 20,
    borderRadius: 8,
    width: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#ffffff",
  },
  closeButton: {
    fontSize: 18,
    color: "#E57373",
  },
  input: {
    height: 200,
    minHeight: 100,
    borderColor: "#333",
    borderWidth: 1,
    marginBottom: 20,
    paddingLeft: 10,
    borderRadius: 5,
    fontSize: 18,
    color: "#fff",
    fontWeight: "bold",
    backgroundColor: "#2A2A2A",
  },
  pickerContainer: {
    marginBottom: 20,
    width: "100%",
  },
  picker: {
    height: 60,
    width: "50%",
    fontSize: fontSize,
    fontFamily: 'bold',
    color: "#fff",
    backgroundColor: "#2A2A2A",
  },
  pickerAbout: {
    height: 60,
    width: "70%",
    fontSize: fontSize,
    fontFamily: 'bold',
    color: "#fff",
    backgroundColor: "#2A2A2A",
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    backgroundColor: "#1E88E5",
    padding: paddingSize,
    borderRadius: 5,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  modalAboutOverlay: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalAboutContainer: {
    backgroundColor: '#000', // ظل أغمق
    width: width * 0.8, // العرض 80% من عرض الشاشة
    height: height * 0.55, // الارتفاع 55% من ارتفاع الشاشة
    borderRadius: 40,
    padding: 20,
  },
  modalAboutHeader: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalAboutTitle: {
    fontSize: fontSize * 1.2, 
    fontWeight: 'bold',
    color: 'white',
  },
  containerAbout: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "#555", // خلفية داكنة
    marginBottom: 10,
  },
  modalFooterAbout: {
    flex: 0.5,
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  buttonTextAbout: {
    fontSize: fontSize, 
    textAlign: 'center',
    color: "#000",
    marginTop: 5,
  },
  buttonAbout: {
    width: width * 0.5,
    height: height * 0.045,
    borderRadius: 5,
    marginTop: 10,
  },
});

