const axios = require('axios');
require('dotenv').config();

const triggerIngestion = async (type, data) => {
  try {
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
    let text = '';
    let collectionName = '';

    if (type === 'job') {
      text = `${data.title}. ${data.description}. Keywords: ${data.requiredSkills.join(', ')}`;
      collectionName = 'jobs';
    } else if (type === 'profile') {
      text = `${data.bio}. Experience: ${data.experience}. Skills: ${data.skills.join(', ')}`;
      collectionName = 'freelancers';
    }

    await axios.post(`${aiServiceUrl}/api/v1/ingest`, {
      id: data.id,
      text,
      metadata: { 
        type, 
        location: data.location || 'Remote',
        budget: data.budget || 0,
        skillLevel: data.skillLevel || 'Intermediate',
        duration: data.duration || 'medium',
        paymentType: data.paymentType || 'fixed'
      },

      collection_name: collectionName
    });


    console.log(`✅ AI Ingestion triggered for ${type}: ${data.id}`);
  } catch (error) {
    console.error(`❌ AI Ingestion failed for ${type}:`, error.message);
  }
};

module.exports = { triggerIngestion };
