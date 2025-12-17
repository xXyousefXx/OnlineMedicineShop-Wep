const bcrypt = require('bcrypt');
const { pool, initializeDatabase } = require('./db');

const SALT_ROUNDS = 10;

async function seedDatabase() {
  await initializeDatabase();
  
  const client = await pool.connect();
  try {
    const userCheck = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count) === 0) {
      const adminHash = await bcrypt.hash('admin123', SALT_ROUNDS);
      const userHash = await bcrypt.hash('user123', SALT_ROUNDS);
      
      await client.query(`
        INSERT INTO users (username, email, password, role) VALUES
        ($1, 'admin@pharmacare.com', $2, 'admin'),
        ($3, 'user@pharmacare.com', $4, 'user')
      `, ['admin', adminHash, 'user', userHash]);
      console.log('Demo users created: admin/admin123 and user/user123');
    }

    const productCheck = await client.query('SELECT COUNT(*) FROM products');
    if (parseInt(productCheck.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO products (name, description, price, stock, category) VALUES
        ('Paracetamol 500mg', 'Pain relief and fever reducer', 5.99, 100, 'Pain Relief'),
        ('Ibuprofen 400mg', 'Anti-inflammatory pain relief', 7.99, 75, 'Pain Relief'),
        ('Cough Syrup', 'Relieves cough and cold symptoms', 12.99, 50, 'Cold & Flu'),
        ('Vitamin C 1000mg', 'Immune system support', 15.99, 120, 'Vitamins'),
        ('Bandages Pack', 'Sterile adhesive bandages', 8.99, 200, 'First Aid'),
        ('Amoxicillin 500mg', 'Antibiotic for infections', 18.99, 60, 'Antibiotics')
      `);
      console.log('Demo products created');
    }

    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase();
