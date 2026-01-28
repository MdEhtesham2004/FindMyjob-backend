import { List, Datagrid, TextField, DateField, Edit, SimpleForm, SelectInput, TextInput } from 'react-admin';

export const ApplicationList = () => (
    <List>
        <Datagrid rowClick="edit">
            <TextField source="id" />
            <TextField source="user.full_name" label="Applicant" />
            <TextField source="job.title" label="Job" />
            <TextField source="status" />
            <DateField source="applied_at" />
        </Datagrid>
    </List>
);

export const ApplicationEdit = () => (
    <Edit>
        <SimpleForm>
            <TextInput source="user.full_name" label="Applicant" disabled />
            <TextInput source="job.title" label="Job" disabled />
            <SelectInput source="status" choices={[
                { id: 'pending', name: 'Pending' },
                { id: 'reviewed', name: 'Reviewed' },
                { id: 'shortlisted', name: 'Shortlisted' },
                { id: 'accepted', name: 'Accepted' },
                { id: 'rejected', name: 'Rejected' },
            ]} />
            <TextInput source="notes" multiline rows={3} fullWidth label="Admin Notes" />
        </SimpleForm>
    </Edit>
);
