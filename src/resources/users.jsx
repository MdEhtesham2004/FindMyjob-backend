import {
    List,
    Datagrid,
    TextField,
    EmailField,
    DateField,
    BooleanField,
    Edit,
    SimpleForm,
    TextInput,
    BooleanInput,
    SelectInput,
    NumberInput,
    NumberField
} from 'react-admin';

export const UserList = () => (
    <List>
        <Datagrid rowClick="edit">
            <TextField source="id" />
            <TextField source="full_name" />
            <EmailField source="email" />
            <TextField source="role" />
            <NumberField source="company_id" label="Company ID" />
            <BooleanField source="is_active" />
            <DateField source="created_at" />
        </Datagrid>
    </List>
);

export const UserEdit = () => (
    <Edit>
        <SimpleForm>
            <TextInput source="full_name" fullWidth />
            <TextInput source="email" disabled />
            <TextInput source="phone" />
            <TextInput source="location" />
            <SelectInput source="role" choices={[
                { id: 'user', name: 'User (Job Seeker)' },
                { id: 'employer', name: 'Employer' },
                { id: 'admin', name: 'Admin' },
            ]} />
            <NumberInput source="company_id" label="Company ID" helperText="Set this to link user to a company (for employers)" />
            <BooleanInput source="is_active" />
        </SimpleForm>
    </Edit>
);
