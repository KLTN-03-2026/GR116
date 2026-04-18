const axios = require('axios');
require('dotenv').config();

const triggerIngestion = async (type, data) => {
  try {
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
    let text = '';
    let collectionName = '';
    let chunks = [];

    if (type === 'job') {
      text = `JOB TITLE: ${data.title}. DESCRIPTION: ${data.description}. REQUIRED SKILLS: ${data.requiredSkills.join(', ')}.`;
      collectionName = 'jobs';
      chunks = [
        `JOB SUMMARY: ${data.title} - ${data.description.substring(0, 200)}`,
        `TECHNICAL REQUIREMENTS: ${data.requiredSkills.join(', ')}`,
        `FULL DESCRIPTION: ${data.description}`
      ];
    } else if (type === 'profile') {
      const skillsStr = Array.isArray(data.skills) ? data.skills.join(', ') : data.skills;
      text = `BIO: ${data.bio}. EXPERIENCE: ${data.experience}. SKILLS: ${skillsStr}.`;
      collectionName = 'freelancers';
      chunks = [
        `ABOUT ME: ${data.bio}`,
        `PROFESSIONAL EXPERIENCE: ${data.experience}`,
        `SKILLS LIST: ${skillsStr}`
      ];
    }

    await axios.post(`${aiServiceUrl}/api/v1/ingest`, {
      id: data.userId || data.id, // Using userId for profile, id for jobs
      text,
      metadata: { 
        type, 
        location: data.location || 'Remote',
        budget: data.rateHourly || data.budgetMax || 0,
        skillLevel: data.skillLevel || 'Intermediate',
        availability: data.availability ?? true
      },
      collection_name: collectionName,
      chunks: chunks
    });


    console.log(`✅ AI Ingestion triggered for ${type}: ${data.id}`);
  } catch (error) {
    console.error(`❌ AI Ingestion failed for ${type}:`, error.message);
  }
};

module.exports = { triggerIngestion };
