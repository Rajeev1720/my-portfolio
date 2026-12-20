export const jobs = [
  [
    "TMF Health",
    "Senior Agentic AI Engineer",
    "Aug 2023 – Present",
    "Austin, TX",
    "I led a healthcare knowledge platform from prototype to production. Clinical and compliance teams helped define when agents could answer policy questions and when a reviewer needed to intervene.",
  ],
  [
    "Capital One",
    "AI/ML Engineer",
    "Apr 2021 – Jul 2023",
    "McLean, VA",
    "I built and deployed card fraud models, tested new versions alongside live models and monitored how transaction patterns changed over time.",
  ],
  [
    "State of Delaware",
    "Data Scientist",
    "May 2018 – Mar 2021",
    "Dover, DE",
    "I brought agency data together in a shared lakehouse and presented forecasts, uncertainty ranges and demand drivers to state leaders.",
  ],
  [
    "AVEVA",
    "Data Analytics Engineer",
    "Nov 2016 – Apr 2018",
    "Lake Forest, CA",
    "I connected plant, inventory and order systems with Kafka and Spark. Automated reconciliation reports helped planners spot discrepancies across manufacturing sites.",
  ],
  [
    "Apollo Health",
    "Python Developer",
    "Jul 2014 – Sep 2016",
    "Hyderabad, India",
    "I developed Django services for patient records, appointments and billing. I integrated HL7 lab results and routed incomplete messages to staff for review.",
  ],
];
export const skills = [
  [
    "Agent orchestration",
    "LangGraph, LangChain, CrewAI, MCP, Agent memory, Human review",
  ],
  ["Language models", "Vertex AI, Gemini, Claude, Llama, QLoRA, Hugging Face"],
  [
    "Retrieval & evaluation",
    "RAG, Vertex AI Vector Search, Hybrid search, Reranking, RAGAS, LangSmith",
  ],
  [
    "Machine learning",
    "XGBoost, TensorFlow, Scikit-learn, SARIMA, SHAP, MLflow",
  ],
  [
    "Data engineering",
    "Python, SQL, PySpark, Kafka, BigQuery, PostgreSQL, Databricks",
  ],
  [
    "Cloud & delivery",
    "Google Cloud, AWS, Azure, FastAPI, Docker, Kubernetes, Terraform, GitHub Actions",
  ],
];
export const projects = [
  [
    "Healthcare policy agents",
    "Clinical reviewers can trace prior authorization guidance back to the approved policy.",
    "LangGraph, Vertex AI, FastAPI",
    "A drug name or billing code can change the answer to a coverage question. I combined keyword and semantic search, then reranked passages against policy metadata. A validator blocks unsupported claims, and sensitive answers pause for human review.",
  ],
  [
    "Real-time card fraud detection",
    "Each card authorization gets a risk score while the transaction is in progress.",
    "SageMaker, XGBoost, Redis",
    "I used Redis to retrieve behavioral features within the authorization window. I compared models on later periods of transaction history to balance fraud capture against false declines, then used SHAP to explain flagged transactions to investigators.",
  ],
  [
    "Public service forecasting",
    "Agency leaders used seasonal demand forecasts to plan budgets and staffing.",
    "Azure ML, SARIMA, PySpark",
    "I modeled changes in service volume using holidays, regional patterns and prior demand. I tested forecasts against seasonal baselines across successive time periods and added checks to stop runs when agency data was incomplete.",
  ],
];
