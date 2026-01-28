import {
    List,
    Datagrid,
    TextField,
    DateField,
    BooleanField,
    NumberField,
    Edit,
    SimpleForm,
    TextInput,
    BooleanInput,
    NumberInput,
    SelectInput,
    Create,
    ReferenceInput,
    FunctionField
} from 'react-admin';
import { Chip } from '@mui/material';

// Custom field to display company name from nested object
const CompanyNameField = ({ record }) => {
    if (!record || !record.company) return <span>-</span>;
    return <span>{record.company.name}</span>;
};

// Applications count badge
const ApplicationsCountField = ({ record }) => {
    if (!record) return null;
    const count = record.applications_count || 0;
    return (
        <Chip
            label={count}
            color={count > 0 ? "primary" : "default"}
            size="small"
            title={`${count} application(s)`}
        />
    );
};

export const JobList = () => (
    <List>
        <Datagrid rowClick="edit">
            <TextField source="id" />
            <TextField source="title" />
            <FunctionField
                label="Company"
                render={record => <CompanyNameField record={record} />}
            />
            <TextField source="location" />
            <TextField source="job_type" label="Type" />
            <BooleanField source="is_remote" label="Remote" />
            <BooleanField source="is_active" label="Active" />
            <FunctionField
                label="Applications"
                render={record => <ApplicationsCountField record={record} />}
            />
            <DateField source="created_at" />
        </Datagrid>
    </List>
);

export const JobEdit = () => (
    <Edit>
        <SimpleForm>
            <TextInput source="title" fullWidth />
            <TextInput source="description" multiline rows={5} fullWidth />
            <TextInput source="requirements" multiline rows={3} fullWidth />
            <TextInput source="responsibilities" multiline rows={3} fullWidth />
            <TextInput source="location" />
            <SelectInput source="job_type" choices={[
                { id: 'full-time', name: 'Full-time' },
                { id: 'part-time', name: 'Part-time' },
                { id: 'contract', name: 'Contract' },
                { id: 'internship', name: 'Internship' },
            ]} />
            <SelectInput source="experience_level" choices={[
                { id: 'entry', name: 'Entry' },
                { id: 'mid', name: 'Mid' },
                { id: 'senior', name: 'Senior' },
                { id: 'lead', name: 'Lead' },
            ]} />
            <NumberInput source="salary_min" />
            <NumberInput source="salary_max" />
            <TextInput source="skills_required" fullWidth helperText="Comma-separated" />
            <TextInput source="apply_url" fullWidth label="External Apply URL" helperText="Leave empty to allow in-app applications" />
            <BooleanInput source="is_remote" />
            <BooleanInput source="is_active" />
        </SimpleForm>
    </Edit>
);

export const JobCreate = () => (
    <Create>
        <SimpleForm>
            <TextInput source="title" fullWidth required />
            <TextInput source="description" multiline rows={5} fullWidth required />
            <TextInput source="requirements" multiline rows={3} fullWidth />
            <TextInput source="location" />
            <SelectInput source="job_type" choices={[
                { id: 'full-time', name: 'Full-time' },
                { id: 'part-time', name: 'Part-time' },
                { id: 'contract', name: 'Contract' },
                { id: 'internship', name: 'Internship' },
            ]} defaultValue="full-time" />
            <NumberInput source="salary_min" />
            <NumberInput source="salary_max" />
            <TextInput source="skills_required" fullWidth helperText="Comma-separated" />
            <TextInput source="apply_url" fullWidth label="External Apply URL" helperText="Leave empty to allow in-app applications" />
            <BooleanInput source="is_remote" />
            <BooleanInput source="is_active" defaultValue={true} />
        </SimpleForm>
    </Create>
);
