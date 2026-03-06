const mongoose = require('mongoose');
const Post = require('./models/Post');
require('dotenv').config();

const samplePosts = [
  {
    title: "การเริ่มต้นเรียนรู้ React สำหรับมือใหม่",
    titleEn: "Getting Started with React for Beginners",
    slug: "getting-started-with-react",
    content: `# การเริ่มต้นเรียนรู้ React 🚀

React เป็น **JavaScript Library** ที่ใช้สร้าง User Interface ได้อย่างมีประสิทธิภาพ พัฒนาโดย *Facebook (Meta)*

## ทำไมต้อง React?

![React Logo](https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/React-icon.svg/512px-React-icon.svg.png)
*โลโก้ของ React - JavaScript Library ยอดนิยม*

### ข้อดีของ React:

1. **Component-Based** 
   - แบ่ง UI เป็นส่วนเล็กๆ จัดการง่าย
   - Reusable components

2. **Virtual DOM** 
   - เร็วและมีประสิทธิภาพ
   - อัปเดตเฉพาะส่วนที่เปลี่ยนแปลง

3. **Ecosystem ใหญ่**
   - มี library และเครื่องมือมากมาย
   - ชุมชนใหญ่ หาคำตอบง่าย

## ตัวอย่าง Code

\`\`\`jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(c => c + 1)}>
        Increment
      </button>
    </div>
  );
}
\`\`\`

## ตารางเปรียบเทียบ

| Feature | React | Vue | Angular |
|---------|-------|-----|---------|
| Learning Curve | ปานกลาง | ง่าย | ยาก |
| Performance | ดีมาก | ดี | ดี |
| Community | ใหญ่มาก | ใหญ่ | ใหญ่ |

## บทสรุป

> "React ทำให้การสร้าง UI ที่ซับซ้อนกลายเป็นเรื่องง่าย" - ผมเอง 😄

เริ่มต้นเรียนรู้ได้ที่ [React Official](https://react.dev)

---

*เขียนเมื่อ: มีนาคม 2026*`,
    contentEn: `# Getting Started with React

React is a JavaScript library for building user interfaces.

## Why React?

- Component-based architecture
- Virtual DOM for performance
- Huge ecosystem

## Example Code

\`\`\`jsx
function App() {
  return <h1>Hello, World!</h1>;
}
\`\`\``,
    excerpt: "เริ่มต้นเรียนรู้ React ตั้งแต่ศูนย์ สำหรับมือใหม่ที่อยากสร้าง Web Application สมัยใหม่",
    excerptEn: "Learn React from scratch for beginners",
    tags: ["react", "javascript", "tutorial", "frontend"],
    category: "programming",
    coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200",
    ogImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200",
    published: true,
    featured: true,
    views: 1250,
    metaTitle: "สอน React ตั้งแต่ศูนย์ สำหรับมือใหม่ | My Blog",
    metaDescription: "คู่มือเริ่มต้นเรียน React ฉบับสมบูรณ์ พร้อมตัวอย่าง code และคำอธิบายละเอียด",
    keywords: ["react", "เรียน react", "สอน react", "javascript"],
    author: "Admin"
  },
  {
    title: "10 เคล็ดลับการเขียน Code ให้ Clean",
    titleEn: "10 Tips for Writing Clean Code",
    slug: "10-tips-clean-code",
    content: `# 10 เคล็ดลับการเขียน Code ให้ Clean ✨

การเขียน Code ที่ดีไม่ใช่แค่ "ทำงานได้" แต่ต้องอ่านง่าย ดูแลง่าย ด้วย

## 1. ตั้งชื่อตัวแปรให้สื่อความหมาย

❌ ไม่ดี:
\`\`\`javascript
const x = 365;
const y = 'John';
\`\`\`

✅ ดี:
\`\`\`javascript
const DAYS_IN_YEAR = 365;
const userName = 'John';
\`\`\`

## 2. Function ทำสิ่งเดียว

![Clean Code](https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800)

> "Function ควรทำสิ่งเดียว แต่ทำได้ดี"

## 3. หลีกเลี่ยง Comment ที่ไม่จำเป็น

\`\`\`javascript
// ❌ ไม่ต้อง comment แบบนี้
// Increment i by 1
i++;

// ✅ แต่ควร comment แบบนี้
// Compensate for edge case in leap year calculation
adjustDays();
\`\`\`

## สรุป

| หลักการ | ความสำคัญ |
|---------|-----------|
| ตั้งชื่อดี | ⭐⭐⭐⭐⭐ |
| Single Responsibility | ⭐⭐⭐⭐⭐ |
| DRY (Don't Repeat) | ⭐⭐⭐⭐ |

---

Happy Coding! 🚀`,
    excerpt: "เคล็ดลับการเขียนโค้ดให้สะอาด อ่านง่าย ดูแลง่าย สำหรับนักพัฒนาทุกระดับ",
    excerptEn: "Tips for writing clean, readable, and maintainable code",
    tags: ["clean-code", "best-practices", "programming"],
    category: "programming",
    coverImage: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200",
    published: true,
    featured: false,
    views: 890,
    author: "Admin"
  },
  {
    title: "รีวิว: ชีวิต Working from Home",
    titleEn: "Review: Working from Home Life",
    slug: "working-from-home-review",
    content: `# รีวิว: ชีวิต Working from Home 🏠

หลังจากทำงานที่บ้านมา 2 ปี มีอะไรดี อะไรเสีย มาเล่าให้ฟัง

## ข้อดี ✅

### 1. ประหยัดเวลาเดินทาง

![Work from home](https://images.unsplash.com/photo-1593642632823-8f78536788c6?w=800)

จากที่เคยตื่น 6 โมงเช้า ตอนนี้ตื่น 8 โมงก็ยังทัน! 😴

### 2. ยืดหยุ่นเรื่องเวลา

- ทำงานตอนไหนก็ได้ที่สะดวก
- มีเวลาให้ครอบครัวมากขึ้น
- ออกกำลังกายตอนกลางวันได้

## ข้อเสีย ❌

> "บางทีก็เหงา ไม่มีคนคุยระหว่างทำงาน"

### 1. Work-Life Balance ลำบาก

บางวันทำงานถึงดึก เพราะไม่มีใครไล่กลับบ้าน 😅

### 2. ขาดการสื่อสารแบบ face-to-face

## อุปกรณ์ที่ใช้

| อุปกรณ์ | ราคา | คะแนน |
|---------|------|--------|
| เก้าอี้ ergonomic | 15,000 | ⭐⭐⭐⭐⭐ |
| โต๊ะปรับระดับ | 12,000 | ⭐⭐⭐⭐ |
| Monitor 27" | 8,000 | ⭐⭐⭐⭐⭐ |

## บทสรุป

ส่วนตัวชอบ WFH มากกว่า แต่ก็อยากเจอเพื่อนร่วมงานบ้างเหมือนกัน

---

*คุณล่ะ ชอบทำงานที่ไหนมากกว่า?*`,
    excerpt: "รีวิวชีวิตทำงานที่บ้านหลัง 2 ปี ข้อดี ข้อเสีย และอุปกรณ์ที่ใช้",
    excerptEn: "A review of working from home after 2 years",
    tags: ["lifestyle", "work-from-home", "review"],
    category: "lifestyle",
    coverImage: "https://images.unsplash.com/photo-1593642632823-8f78536788c6?w=1200",
    published: true,
    featured: true,
    views: 2100,
    author: "Admin"
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blog');
    console.log('Connected to MongoDB');

    // Clear existing posts
    await Post.deleteMany({});
    console.log('Cleared existing posts');

    // Insert sample posts
    for (const postData of samplePosts) {
      const post = new Post(postData);
      post.publishedAt = new Date();
      await post.save();
      console.log(`Created post: ${post.title}`);
    }

    console.log('\n✅ Seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
